import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Dot, Lbl, Plot, cl } from '../2026-11-13-sat-parabola-line/Composition';

export const SLUG = '2026-11-15-sat-difference-quotient';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- the maths (same formulas as verify.py) ----------
type Fn = (x: number) => number;
export const GREEN = C.primary;
export const VIO = C.violet;
export const GOLD = '#f5b301'; // "the h that survives"
export const BLUE = C.blue; // run
export const PINK = '#e0589a'; // rise
export { Dot, Lbl, Plot, cl };
export const inv: Fn = (x) => 1 / Math.max(x, 0.2); // y = 1/x (x > 0)
export const quot = (h: number): Fn => (x) => (1 / (Math.max(x, 0.05) + h) - 1 / Math.max(x, 0.05)) / h;
export const choiceC = (h: number): Fn => (x) => -1 / (Math.max(x, 0.05) * (Math.max(x, 0.05) + h));
export const choiceA: Fn = (x) => -1 / (Math.max(x, 0.05) * Math.max(x, 0.05));

// Drawn positions everywhere: x = 1, h = 2 -> P = (1, 1), Q = (3, 1/3).
export const G = { ox: 130, oy: 760, kx: 110, ky: 150, xr: [-0.4, 6.0] as [number, number], yr: [-0.5, 3.8] as [number, number] };
const GQ = { ox: 90, oy: 520, kx: 95, ky: 75, xr: [-0.4, 6.0] as [number, number], yr: [-0.5, 3.8] as [number, number] };
type Geo = typeof G;

type GProps = {
  geo?: Geo; id: string; size?: number; curveP?: number; sec?: number; dots?: number; drops?: number;
  letters?: number; ylab?: string; legs?: number; legLbl?: number; nums?: number; w?: number; secW?: number; dotR?: number; extra?: (m: (x: number, y: number) => Pt) => React.ReactNode;
};

/** y = 1/x with the secant through x = 1 and x = 3 (no numbers unless `nums`). */
export const DQGraph: React.FC<GProps> = ({ geo = G, id, size = 40, curveP = 1, sec = 1, dots = 1, drops = 0, letters = 0, ylab = 'y', legs = 0, legLbl = 0, nums = 0, w = 9, secW = 7, dotR = 13, extra }) => (
  <Stage>
    <Plot {...geo} id={id} size={size} ylab={ylab} nums={nums} xt={[1, 3]} yt={[]} curves={[{ fn: inv, color: GREEN, w, p: curveP }]}>
      {(m) => {
        const P = m(1, 1), Q = m(3, 1 / 3), R = m(3, 1), A = m(1, 0), B = m(3, 0);
        const sA = m(0.55, 1 - (0.55 - 1) / 3), sB = m(3.7, 1 - (3.7 - 1) / 3);
        return (
          <>
            {drops > 0 && (
              <g opacity={drops} stroke={C.muted} strokeWidth={4} strokeDasharray="9 9">
                <line x1={P[0]} y1={P[1]} x2={A[0]} y2={A[1]} />
                <line x1={Q[0]} y1={Q[1]} x2={B[0]} y2={B[1]} />
              </g>
            )}
            {sec > 0 && <line x1={sA[0]} y1={sA[1]} x2={sA[0] + (sB[0] - sA[0]) * sec} y2={sA[1] + (sB[1] - sA[1]) * sec} stroke={VIO} strokeWidth={secW} strokeLinecap="round" />}
            {legs > 0 && (
              <g opacity={legs} fill="none" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
                <g stroke={BLUE}>
                  <line x1={P[0]} y1={P[1]} x2={R[0]} y2={R[1]} />
                  <line x1={P[0]} y1={P[1] - 14} x2={P[0]} y2={P[1] + 14} />
                </g>
                <g stroke={PINK}>
                  <line x1={R[0]} y1={R[1]} x2={Q[0]} y2={Q[1] - 6} />
                  <path d={`M ${Q[0] - 16} ${Q[1] - 26} L ${Q[0]} ${Q[1] - 4} L ${Q[0] + 16} ${Q[1] - 26}`} />
                </g>
              </g>
            )}
            <Dot p={P} o={dots} r={dotR} />
            <Dot p={Q} o={dots} r={dotR} />
            {letters > 0 && (
              <>
                <Lbl p={[A[0], A[1] + 38]} text="x" size={46} o={letters} />
                <Lbl p={[B[0], B[1] + 38]} text="x + h" size={46} o={letters} />
              </>
            )}
            {legLbl > 0 && <Lbl p={[(P[0] + R[0]) / 2, P[1] - 34]} text="h" size={54} color={BLUE} o={legLbl} />}
            {extra?.(m)}
          </>
        );
      }}
    </Plot>
  </Stage>
);

// ---------- small pieces ----------
const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({ x, y, tex, start, size = 58, color, out }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * (out === undefined ? 1 : fadeTo(f, out, 0, 10)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; children: React.ReactNode; out?: number; bg?: string; fg?: string }> = ({ x, y, start, color = C.muted, size = 44, children, out, bg, fg }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color: fg ?? color, background: bg, borderRadius: 999, padding: bg ? '6px 30px' : 0, ...fadeUp(f, start), opacity: ease(f, start, 14) * (out === undefined ? 1 : fadeTo(f, out, 0, 10)) }}>
      {children}
    </div>
  );
};

const fq = (k: string) => `f(${k})`;
const QUOT = '\\dfrac{f(x+h)-f(x)}{h}';
const CHOICES = ['-\\dfrac{1}{x^2}', '-\\dfrac{h}{x(x+h)}', '-\\dfrac{1}{x(x+h)}', '\\dfrac{1}{x(x+h)}'];

/** 2x2 (or 1x4) grid of the answer choices. `active(i)` 0..1 = neutral highlight while being read; `good` = green on C. */
const ChoiceGrid: React.FC<{ x: number; y: number; w: number; cols?: number; start: (i: number) => number; active?: (i: number) => number; good?: number; size?: number; hgt?: number }> = ({ x, y, w, cols = 2, start, active = () => 0, good = 0, size = 52, hgt = 156 }) => {
  const f = useCurrentFrame();
  const gap = 18;
  const cw = (w - gap * (cols - 1)) / cols;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CHOICES.map((c, i) => {
        const a = active(i);
        const g = i === 2 ? good : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), width: cw, boxSizing: 'border-box', height: hgt, background: g > 0 ? 'rgba(33,196,93,0.14)' : C.card, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `6px solid ${g > 0 ? C.green : a > 0 ? VIO : 'transparent'}`, scale: String(1 + 0.04 * Math.max(a, g)) }}>
            <span style={{ color: g > 0 ? C.green : C.muted, fontSize: 46, fontWeight: 900 }}>{'ABCD'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

/** The question card: f(x) = 1/x, x > 0, h > 0, which expression is equivalent to the quotient. */
const PromptCard: React.FC<{ x: number; y: number; w: number; start: number; size?: number }> = ({ x, y, w, start, size = 44 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '18px 40px 12px', fontSize: size, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>For the function <Tex tex="f(x) = \dfrac{1}{x}" size={size + 10} />,</div>
      <div style={{ whiteSpace: 'nowrap' }}>where <Tex tex="x > 0" size={size + 4} /> and <Tex tex="h > 0," size={size + 4} /></div>
      <div style={{ whiteSpace: 'nowrap' }}>which expression is equivalent to</div>
      <div style={{ textAlign: 'center' }}><Tex tex={`${QUOT}\\;?`} size={size + 20} /></div>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gold = at(scene, 0, 0.5);
  const q = f >= gold ? `\\dfrac{f(x+h)-f(x)}{${cl(GOLD, 'h')}}` : QUOT;
  const chipT = at(scene, 0, 0.78);
  const slip = at(scene, 0, 0.85);
  const wob = f > slip ? Math.sin((f - slip) * 0.7) * 4 * Math.max(0, 1 - (f - slip) / 80) : 0;
  const sweep = ease(f, gold, 14);
  return (
    <>
      <DQGraph id="g-intro" curveP={ease(f, 2, 30)} sec={ease(f, 12, 22)} dots={ease(f, 26, 8)} />
      <div style={{ position: 'absolute', left: 880, top: 190, whiteSpace: 'nowrap', ...fadeUp(f, 4) }}>
        <Tex tex={q} size={104} />
      </div>
      <div style={{ position: 'absolute', left: 880, top: 500, clipPath: `inset(0 ${100 - 100 * sweep}% 0 0 round 999px)` }}>
        <div style={{ background: GOLD, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>÷ h</div>
      </div>
      <div style={{ position: 'absolute', left: 880, top: 640, transform: `rotate(${wob}deg)`, background: C.card, border: `6px solid ${GOLD}`, borderRadius: 26, padding: '12px 36px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(245,179,1,0.2)', ...fadeUp(f, chipT) }}>
        h still in the answer<span style={{ display: 'inline-block', color: GOLD, transform: `scale(${pop(f, chipT + 10)})` }}>?!</span>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const act = (i: number) => {
    // A and B are read in line 3, C and D in line 4 (indices 3 and 4)
    const [li, k] = i < 2 ? [3, i] : [4, i - 2];
    const s = at(scene, li, k * 0.5), e = at(scene, li, k * 0.5 + 0.5);
    return ease(f, s, 8) * fadeTo(f, e, 0, 8);
  };
  return (
    <>
      <Pill x={780} y={104} color={VIO} style={fadeUp(f, 0)}>SAT-style · Level 5</Pill>
      <PromptCard x={780} y={170} w={1070} start={at(scene, 0, 0.3)} />
      <ChoiceGrid x={80} y={660} w={1760} cols={4} hgt={150} start={(i) => at(scene, 1, 0.25 + i * 0.12)} active={act} />
      <DQGraph geo={GQ} id="g-q" size={34} w={7} secW={6} dotR={10} />
      <div style={{ position: 'absolute', left: 90, top: 110, ...fadeUp(f, at(scene, 5, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1, 0);
  return (
    <>
      <DQGraph id="g-asked" drops={ease(f, l2 + 4, 12)} letters={ease(f, l2 + 10, 12)} legs={ease(f, at(scene, 1, 0.4), 16)} legLbl={ease(f, at(scene, 1, 0.5), 12)}
        extra={(m) => {
          const o = ease(f, at(scene, 1, 0.62), 12);
          return <Lbl p={m(3.14, 0.66)} text="f(x+h) − f(x)" size={44} color={PINK} o={o} anchor="start" />;
        }} />
      <TexRow x={860} y={150} start={at(scene, 0, 0.0)} tex="f(x) = \dfrac{1}{x}" />
      <TexRow x={860} y={300} start={at(scene, 0, 0.35)} tex={`f(${cl(VIO, 'x+h')}) = \\dfrac{1}{${cl(VIO, 'x+h')}}`} />
      <div style={{ position: 'absolute', left: 860, top: 470, whiteSpace: 'nowrap', fontSize: 62, fontWeight: 900, ...fadeUp(f, at(scene, 1, 0.7)) }}>
        slope = <span style={{ color: PINK }}>rise</span> ÷ <span style={{ color: BLUE }}>run</span>
      </div>
      <Note x={860} y={640} start={at(scene, 2, 0.25)} bg={C.card} fg={C.ink} size={50}>→ one simple fraction, match a choice</Note>
    </>
  );
};

const makePause = (seconds: number, variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? (
        <VariantCard x={80} y={170} w={1130} start={4} />
      ) : (
        <>
          <PromptCard x={80} y={110} w={1130} start={4} size={38} />
          <ChoiceGrid x={80} y={545} w={1130} start={() => 8} size={50} hgt={140} />
        </>
      )}
      <div style={{ display: 'none' }}>{f}</div>
      <Countdown scene={scene} seconds={seconds} x={1580} y={480} tick={TICK} />
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 860;
  const L6 = at(scene, 5, 0.0);
  const nested = f >= at(scene, 5, 0.55);
  const topTex = nested ? '\\dfrac{\\dfrac{-h}{x(x+h)}}{h}' : `\\dfrac{${cl(GREEN, 'f(x+h)-f(x)')}}{h}`;
  const gl = ease(f, at(scene, 3, 0.35), 12);
  return (
    <>
      <TexRow x={80} y={150} start={2} tex={topTex} size={62} />
      <TexRow x={80} y={470} start={at(scene, 0, 0.1)} tex="f(x+h) = \dfrac{1}{x+h}" size={56} />
      <TexRow x={80} y={620} start={at(scene, 0, 0.3)} tex="f(x) = \dfrac{1}{x}" size={56} />
      <TexRow x={X} y={125} start={at(scene, 0, 0.5)} tex="\dfrac{1}{x+h} - \dfrac{1}{x}" out={L6} />
      <Note x={X} y={300} start={at(scene, 1, 0.45)} out={L6} fg={C.ink} bg={C.card} size={44}>
        common denominator: <Tex tex="x(x+h)" size={52} />
      </Note>
      <TexRow x={X} y={395} start={at(scene, 2, 0.35)} tex={`\\dfrac{${cl(VIO, 'x')}}{x(x+h)} - \\dfrac{${cl(VIO, 'x+h')}}{x(x+h)}`} out={L6} />
      <TexRow x={X} y={590} start={at(scene, 3, 0.4)} tex={`\\dfrac{x - ${cl(GOLD, '(')}x+h${cl(GOLD, ')')}}{x(x+h)}`} />
      <Note x={1230} y={600} start={at(scene, 3, 0.55)} bg={GOLD} fg="#fff" size={44}>Keep them!</Note>
      <div style={{ position: 'absolute', left: X + 500, top: 560, opacity: ease(f, at(scene, 3, 0.3), 1), display: 'none' }}>{gl}</div>
      <TexRow x={1230} y={690} start={at(scene, 4, 0.4)} tex={`${cl(C.red, '\\cancel{x}')} - ${cl(C.red, '\\cancel{x}')} - h = -h`} size={56} />
      <TexRow x={X} y={300} start={at(scene, 5, 0.3)} tex="\dfrac{-h}{x(x+h)}" size={64} color={GREEN} />
    </>
  );
};

const MiniChoices: React.FC<{ good: number }> = ({ good }) => (
  <ChoiceGrid x={110} y={695} w={1700} cols={4} start={() => 0} good={good} size={50} hgt={140} />
);

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 240;
  const l3 = at(scene, 2, 0);
  const l4 = at(scene, 3, 0);
  const row1 = f >= at(scene, 1, 0.05)
    ? `\\dfrac{-${cl(C.red, '\\cancel{h}')}}{x(x+h)} \\cdot \\dfrac{1}{${cl(C.red, '\\cancel{h}')}}`
    : '\\dfrac{-h}{x(x+h)} \\cdot \\dfrac{1}{h}';
  const res = f >= l4 + 4 ? `= -\\dfrac{1}{x(x+${cl(GOLD, 'h')})}` : '= -\\dfrac{1}{x(x+h)}';
  const glow = ease(f, l4 + 4, 12);
  return (
    <>
      <TexRow x={X} y={125} start={at(scene, 0, 0.35)} tex={row1} size={66} />
      <TexRow x={X} y={330} start={at(scene, 2, 0.3)} tex={res} size={70} />
      {glow > 0 && <div style={{ position: 'absolute', left: X + 440, top: 370, width: 120, height: 120, borderRadius: 60, boxShadow: `0 0 0 ${8 * glow}px ${GOLD}`, opacity: 0.0 }} />}
      <Answer x={1560} y={330} value="C" start={at(scene, 2, 0.88)} chime={CHIME} />
      <Confetti x={1560} y={330} start={at(scene, 2, 0.88)} seed={11} />
      <Note x={X} y={565} start={l4 + 8} bg={C.card} fg={GOLD} size={50}>part of a sum → can't cancel</Note>
      <Note x={1060} y={568} start={at(scene, 3, 0.7)} bg={GOLD} fg="#fff" size={46}>h still in the answer ✓</Note>
      <MiniChoices good={ease(f, at(scene, 2, 0.8), 12)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 860;
  const nums = ease(f, at(scene, 1, 0.2), 14);
  const early = at(scene, 4, 0);
  const late = at(scene, 7, 0);
  const rows: { l: string; tex: string; ok: boolean; note?: string; s: number }[] = [
    { l: 'A', tex: '-\\dfrac{1}{1^2} = -1', ok: false, s: at(scene, 4, 0.4) },
    { l: 'B', tex: '-\\dfrac{2}{1\\cdot 3} = -\\dfrac{2}{3}', ok: false, s: at(scene, 4, 0.75) },
    { l: 'C', tex: '-\\dfrac{1}{1\\cdot 3} = -\\dfrac{1}{3}', ok: true, s: at(scene, 5, 0.55) },
    { l: 'D', tex: '+\\dfrac{1}{3}', ok: false, note: 'wrong sign', s: at(scene, 6, 0.3) },
  ];
  return (
    <>
      <DQGraph id="g-s2" nums={nums} drops={1} letters={1 - nums} legs={1} legLbl={0}
        extra={(m) => (
          <>
            <Lbl p={m(1.55, 1.68)} text="(1, 1)" size={46} o={nums} />
            <Lbl p={m(3.18, 0.66)} text="(3, 1/3)" size={46} o={nums} anchor="start" />
            <Lbl p={m(2, 1.25)} text="h = 2" size={50} color={BLUE} o={nums} />
          </>
        )} />
      <Note x={X} y={130} start={at(scene, 0, 0.3)} out={early} fg={VIO} size={70}>Pick numbers</Note>
      <div style={{ position: 'absolute', left: X, top: 230, display: 'flex', gap: 30, ...fadeUp(f, at(scene, 1, 0.3)), opacity: ease(f, at(scene, 1, 0.3), 14) * fadeTo(f, early, 0, 10) }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 24, padding: '4px 40px', fontSize: 76, fontWeight: 900 }}>x = 1</div>
        <div style={{ background: BLUE, color: '#fff', borderRadius: 24, padding: '4px 40px', fontSize: 76, fontWeight: 900 }}>h = 2</div>
      </div>
      <Note x={X} y={350} start={at(scene, 1, 0.65)} out={early} size={44}>h = 1? B and C tie, so avoid it</Note>
      <TexRow x={X} y={420} start={at(scene, 2, 0.35)} tex={`${fq('3')} = \\dfrac{1}{3} \\qquad ${fq('1')} = 1`} size={60} out={early} />
      <div style={{ position: 'absolute', left: X, top: 590, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 3, 0.3)), opacity: ease(f, at(scene, 3, 0.3), 14) * fadeTo(f, early, 0, 10) }}>
        <Tex tex="\dfrac{\dfrac{1}{3} - 1}{2} = \dfrac{-\dfrac{2}{3}}{2} = " size={54} />
        <span style={{ display: 'inline-block', border: `6px solid ${VIO}`, borderRadius: 18, padding: '0 16px', marginLeft: 8 }}>
          <Tex tex="-\dfrac{1}{3}" size={58} />
        </span>
      </div>
      <div style={{ position: 'absolute', left: X, top: 105, whiteSpace: 'nowrap', ...fadeUp(f, early + 4) , opacity: ease(f, early + 4, 14) * fadeTo(f, late, 0, 10) }}>
        <span style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>target </span>
        <span style={{ display: 'inline-block', border: `6px solid ${VIO}`, borderRadius: 18, padding: '12px 28px' }}><Tex tex="-\dfrac{1}{3}" size={52} /></span>
      </div>
      {rows.map((r, i) => {
        const top = [300, 435, 570, 722][i];
        const col = r.ok ? C.green : C.red;
        const o = ease(f, r.s, 12) * fadeTo(f, late, 0, 10);
        const hi = r.ok ? ease(f, r.s + 20, 10) : 0;
        return (
          <div key={r.l} style={{ position: 'absolute', left: X, top, display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: hi > 0 ? 'rgba(33,196,93,0.14)' : 'transparent', borderRadius: 22, padding: hi > 0 ? '12px 32px 12px 16px' : '0 20px 0 0', boxShadow: hi > 0 ? `0 0 0 ${5 * hi}px ${C.green}` : 'none' }}>
            <span style={{ width: 60, fontSize: 56, fontWeight: 900, color: C.muted }}>{r.l}</span>
            <Tex tex={r.tex} size={50} />
            <span style={{ fontSize: 64, fontWeight: 900, color: col }}>{r.ok ? '✓' : '✗'}</span>
            {r.note && <span style={{ fontSize: 44, fontWeight: 800, color: C.red }}>{r.note}</span>}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: X, top: 270, display: 'flex', flexDirection: 'column', gap: 34, opacity: ease(f, late + 6, 14), transform: `translateY(${(1 - ease(f, late + 6, 14)) * 24}px)` }}>
        <div style={{ alignSelf: 'flex-start', background: VIO, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 58, fontWeight: 900 }}>fast: algebra</div>
        <div style={{ alignSelf: 'flex-start', background: GREEN, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 58, fontWeight: 900 }}>safe: pick numbers</div>
        <div style={{ alignSelf: 'flex-start', background: C.card, color: C.ink, border: `5px solid ${GREEN}`, borderRadius: 999, padding: '6px 40px', fontSize: 52, fontWeight: 800 }}>also: double-check</div>
      </div>
    </>
  );
};

const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hs = interpolate(
    f,
    [at(scene, 3, 0.0), at(scene, 3, 0.3), at(scene, 3, 0.65), at(scene, 3, 1.0), at(scene, 4, 0.0), at(scene, 4, 0.35), at(scene, 4, 0.8)],
    [2, 0.5, 4, 2, 2, 4, 0.3],
    clamp,
  );
  const h = Math.max(0.3, hs);
  const GX = { ox: 880, oy: 300, kx: 140, ky: 105, xr: [-0.3, 6.2] as [number, number], yr: [-3.8, 1] as [number, number] };
  const panelO = ease(f, at(scene, 0, 0.2), 14);
  const rowStyle = (s: number, bd = true): React.CSSProperties => ({ padding: '2px 26px', borderBottom: bd ? `3px solid ${C.line}` : 'none', display: 'flex', gap: 22, alignItems: 'center', opacity: ease(f, s, 10) });
  const dot = (c: string) => <div style={{ width: 22, height: 22, borderRadius: 11, background: c, flexShrink: 0 }} />;
  return (
    <>
      <div style={{ position: 'absolute', left: 70, top: 125, width: 1780, height: 720, background: C.card, borderRadius: 26, border: `4px solid ${C.line}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: panelO }}>
        <div style={{ height: 56, borderBottom: `4px solid ${C.line}`, padding: '6px 28px', fontSize: 34, fontWeight: 800, color: C.muted }}>graphing calculator</div>
        <div style={{ width: 720, borderRight: `3px solid ${C.line}`, height: 650 }}>
          <div style={rowStyle(at(scene, 1, 0.2))}>{dot(GREEN)}<Tex tex="f(x) = \dfrac{1}{x}" size={50} /></div>
          <div style={rowStyle(at(scene, 1, 0.6))}>{dot(GREEN)}<Tex tex={QUOT} size={48} /></div>
          <div style={rowStyle(at(scene, 1, 0.85))}>
            {dot(BLUE)}<Tex tex={`h = ${h.toFixed(1)}`} size={50} />
            <svg width={330} height={40}>
              <line x1={14} y1={20} x2={314} y2={20} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
              <line x1={14} y1={20} x2={14 + (h / 5) * 300} y2={20} stroke={BLUE} strokeWidth={8} strokeLinecap="round" />
              <circle cx={14 + (h / 5) * 300} cy={20} r={17} fill={BLUE} />
            </svg>
          </div>
          <div style={rowStyle(at(scene, 2, 0.2))}>{dot(VIO)}<span style={{ fontSize: 44, fontWeight: 900, color: VIO }}>C:</span><Tex tex="-\dfrac{1}{x(x+h)}" size={48} /></div>
          <div style={rowStyle(at(scene, 4, 0.1), false)}>{dot(C.red)}<span style={{ fontSize: 44, fontWeight: 900, color: C.red }}>A:</span><Tex tex="-\dfrac{1}{x^2}" size={48} /></div>
        </div>
      </div>
      <Stage>
        <g opacity={panelO}>
          <Plot {...GX} id="p-s3" nums={1} xt={[1, 2, 3, 4, 5]} yt={[-3, -2, -1]} size={36}
            curves={[
              { fn: quot(h), color: GREEN, w: 13, p: ease(f, at(scene, 1, 0.7), 24) },
              { fn: choiceC(h), color: VIO, w: 5, p: ease(f, at(scene, 2, 0.35), 24) },
              { fn: choiceA, color: C.red, w: 8, p: ease(f, at(scene, 4, 0.2), 24) },
            ]} />
        </g>
      </Stage>
    </>
  );
};

// Trap cards
const CARD_X = [15, 655, 1295];
const CARD_W = 610;
const CARD_TOP = 120;
const TrapCard: React.FC<{ i: number; start: number; letter: string; note: string; noteStart: number; children: React.ReactNode }> = ({ i, start, letter, note, noteStart, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: CARD_X[i], top: CARD_TOP, width: CARD_W, height: 640, background: C.card, borderRadius: 28, border: `5px solid ${C.red}`, boxShadow: '0 8px 30px rgba(239,67,67,0.1)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 24, top: 6, fontSize: 70, fontWeight: 900, color: C.red }}>{letter}</div>
      <div style={{ position: 'absolute', left: 110, top: 30, fontSize: 36, fontWeight: 800, color: C.red, whiteSpace: 'nowrap', ...fadeUp(f, noteStart) }}>{note}</div>
      {children}
    </div>
  );
};
const CRow: React.FC<{ top: number; start: number; tex: string; size?: number }> = ({ top, start, tex, size = 48 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 24, top, whiteSpace: 'nowrap', ...fadeUp(f, start) }}><Tex tex={tex} size={size} /></div>;
};
const CText: React.FC<{ top: number; start: number; color?: string; children: React.ReactNode }> = ({ top, start, color = C.ink, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 24, top, width: 560, whiteSpace: 'nowrap', fontSize: 40, fontWeight: 800, color, lineHeight: 1.25, ...fadeUp(f, start) }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const MG = { ox: CARD_X[2] + 70, oy: 705, kx: 80, ky: 60, xr: [-0.4, 6.0] as [number, number], yr: [-0.4, 2.9] as [number, number] };
  const tilt = ease(f, at(scene, 10, 0.1), 16);
  return (
    <>
      <TrapCard i={0} start={at(scene, 1, 0.05)} letter="A" note="let h be zero" noteStart={at(scene, 1, 0.4)}>
        <CRow top={110} start={at(scene, 1, 0.5)} tex={`-\\dfrac{1}{x(x+h)} \\xrightarrow{\\;${cl(C.red, 'h\\to 0')}\\;} -\\dfrac{1}{x^2}`} />
        <CText top={290} start={at(scene, 2, 0.3)}>calculus later: h → 0.<br />Here h &gt; 0.</CText>
        <CRow top={400} start={at(scene, 3, 0.35)} tex={`x=1,\\ h=2:`} />
        <CRow top={470} start={at(scene, 3, 0.55)} tex={`-1 \\ne -\\dfrac{1}{3}`} />
      </TrapCard>
      <TrapCard i={1} start={at(scene, 4, 0.05)} letter="B" note="forgot ÷ h" noteStart={at(scene, 4, 0.4)}>
        <CRow top={110} start={at(scene, 4, 0.5)} tex="-\dfrac{h}{x(x+h)}" size={52} />
        <CText top={270} start={at(scene, 4, 0.75)}>only the top, not divided by h</CText>
        <CRow top={430} start={at(scene, 5, 0.4)} tex={`-\\dfrac{2}{3} = 2\\times\\left(-\\dfrac{1}{3}\\right)`} />
      </TrapCard>
      <TrapCard i={2} start={at(scene, 6, 0.05)} letter="D" note="wrong order" noteStart={at(scene, 6, 0.4)}>
        <CRow top={100} start={at(scene, 7, 0.3)} tex={`${cl(C.red, '\\dfrac{1}{x} - \\dfrac{1}{x+h}')}`} />
        <CRow top={240} start={at(scene, 8, 0.4)} tex={`x - x ${cl(C.red, '+')} h = +h`} />
        <CText top={315} start={at(scene, 8, 0.6)} color={C.red}>(parentheses dropped)</CText>
      </TrapCard>
      <div style={{ opacity: ease(f, at(scene, 6, 0.05), 10) }}>
      <DQGraph geo={MG} id="g-t" size={32} w={7} secW={6} dotR={10} curveP={ease(f, at(scene, 9, 0.0), 14)} sec={ease(f, at(scene, 9, 0.0), 14)} dots={ease(f, at(scene, 9, 0.0), 14)} ylab=""
        extra={(m) => (
          <>
            <Lbl p={m(3.3, 2.4)} text="slope < 0" size={48} color={C.red} o={tilt} anchor="start" />
            <Lbl p={m(3.3, 1.5)} text="D is +  ✗" size={48} color={C.red} o={ease(f, at(scene, 10, 0.55), 10)} anchor="start" />
          </>
        )} />
      </div>
    </>
  );
};

const VariantCard: React.FC<{ x: number; y: number; w: number; start: number; q?: boolean }> = ({ x, y, w, start, q }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px 20px', fontSize: 46, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ whiteSpace: 'nowrap' }}>Let <Tex tex="g(x) = \dfrac{1}{x+3}" size={56} />, where <Tex tex="x > 0" size={52} /> and <Tex tex="h > 0." size={52} /></div>
      <div style={{ whiteSpace: 'nowrap' }}>Which expression is equivalent to</div>
      <div style={{ textAlign: 'center', marginTop: 6 }}><Tex tex={`\\dfrac{g(x+h)-g(x)}{h} \\;=\\; ${q ? '' : ''}?`} size={62} /></div>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantCard x={300} y={210} w={1320} start={at(scene, 0, 0.3)} />
      <Note x={300} y={700} start={at(scene, 2, 0.5)} fg={C.ink} bg={C.card} size={46}>same idea, with a small twist: the +3</Note>
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 200;
  const l4 = at(scene, 3, 0);
  const l6 = at(scene, 5, 0);
  const r4 = f >= at(scene, 3, 0.5)
    ? `\\dfrac{-${cl(C.red, '\\cancel{h}')}}{(x+3)(x+h+3)} \\cdot \\dfrac{1}{${cl(C.red, '\\cancel{h}')}}`
    : '\\dfrac{-h}{(x+3)(x+h+3)} \\cdot \\dfrac{1}{h}';
  const p = (s: string) => cl(GOLD, s);
  return (
    <>
      <TexRow x={X} y={120} start={at(scene, 0, 0.4)} tex="g(x+h) = \dfrac{1}{x+h+3}" out={l4} />
      <Note x={X} y={295} start={at(scene, 1, 0.45)} out={l4} fg={C.ink} bg={C.card} size={44}>
        common denominator: <Tex tex="(x+3)(x+h+3)" size={52} />
      </Note>
      <TexRow x={X} y={410} start={at(scene, 2, 0.3)} tex={`\\dfrac{(x+3) - ${p('(')}x+h+3${p(')')}}{(x+3)(x+h+3)}`} size={56} out={l4} />
      <TexRow x={X + 760} y={410} start={at(scene, 2, 0.75)} tex="= \dfrac{-h}{(x+3)(x+h+3)}" size={56} out={l4} />
      <TexRow x={X} y={150} start={l4 + 4} tex={r4} size={64} out={l6} />
      <TexRow x={X} y={400} start={at(scene, 4, 0.35)} tex="-\dfrac{1}{(x+3)(x+h+3)}" size={70} color={GREEN} />
      <Answer x={1600} y={420} value="✓" start={at(scene, 4, 0.88)} chime={CHIME} />
      <Confetti x={1600} y={420} start={at(scene, 4, 0.88)} seed={3} />
      <Note x={X} y={690} start={at(scene, 5, 0.1)} fg={C.muted} size={44}>check at x = 1, h = 2:</Note>
      <div style={{ position: 'absolute', left: 760, top: 660, opacity: 0 }} />
      <TexRow x={X + 500} y={620} start={at(scene, 5, 0.3)} tex="\dfrac{\dfrac{1}{6}-\dfrac{1}{4}}{2} = -\dfrac{1}{24}" size={54} />
      <TexRow x={X + 1180} y={650} start={at(scene, 5, 0.65)} tex="-\dfrac{1}{4\cdot 6} = -\dfrac{1}{24}" size={54} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { tex: string; label: string; color: string }[] = [
    { tex: '\\dfrac{x}{x(x+h)} - \\dfrac{x+h}{x(x+h)}', label: '1  common denominator first', color: GREEN },
    { tex: `x - ${cl(GOLD, '(')}x+h${cl(GOLD, ')')}`, label: '2  keep the parentheses', color: VIO },
    { tex: `\\dfrac{-${cl(C.red, 'h')}}{x(x+${cl(GOLD, 'h')})}`, label: '3  ÷ h cancels only the factor h', color: C.red },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 130, top: 130 + i * 230, width: 1660, height: 190, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '0 44px', borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', ...fadeUp(f, at(scene, i, 0.15)) }}>
          <div style={{ fontSize: 46, fontWeight: 800, color: r.color, whiteSpace: 'nowrap' }}>{r.label}</div>
          <Tex tex={r.tex} size={58} />
        </div>
      ))}
      <SignOff start={at(scene, 3, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, false),
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, true),
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="SAT-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the quotient and the 1/x secant, no numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="SAT Math Practice" lines={['Where does', <span><span style={{ color: C.red }}>h</span> go?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', height: '100%', justifyContent: 'center' }}>
      <Tex tex={QUOT} size={70} />
      <svg viewBox="0 0 680 500" style={{ width: '100%', height: 400 }}>
        <Plot ox={70} oy={420} kx={90} ky={100} xr={[-0.4, 6.4]} yr={[-0.5, 3.6]} id="p-thumb" size={44}
          curves={[{ fn: inv, color: GREEN, w: 14 }]}>
          {(m) => {
            const P = m(1, 1), Q = m(3, 1 / 3);
            return (
              <>
                <line x1={m(0.55, 1.15)[0]} y1={m(0.55, 1.15)[1]} x2={m(3.7, 0.1)[0]} y2={m(3.7, 0.1)[1]} stroke={VIO} strokeWidth={13} strokeLinecap="round" />
                <Dot p={P} r={20} />
                <Dot p={Q} r={20} />
              </>
            );
          }}
        </Plot>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
