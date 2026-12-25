import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer } from '../../lib/ui';

export const SLUG = '2026-12-25-threes-in-two-to-243';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = '#7b61ff';
const ORA = '#f59e0b';
const GRN = '#21c45d';
const RED = '#ef4343';
const GREY = '#9aa1b2';
const PX = 980; // working panel x

const NEVER = 1e9;
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
/** Frame at the very end of line i (chime timing). */
const END = (s: Scene, i: number) => at(s, i, 0.97);
const tc = (col: string, t: string) => `\\textcolor{${col}}{${t}}`;

/** Absolutely positioned fade-in block; `e` = frame where it fades out. */
const R: React.FC<{ x: number; y: number; s: number; e?: number; w?: number; c?: boolean; size?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, s, e, w, c, size = 52, color, children, style }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10);
  const o = p * (e === undefined ? 1 : 1 - ease(f, e, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: c ? x - (w ?? 0) / 2 : x, top: y, width: w, textAlign: c ? 'center' : 'left', opacity: o, transform: `translateY(${(1 - p) * 14}px)`, whiteSpace: 'nowrap', fontWeight: 800, fontSize: size, color, ...style }}>
      {children}
    </div>
  );
};
const T: React.FC<{ x: number; y: number; s: number; e?: number; tex: string; size?: number; c?: boolean; w?: number; color?: string }> = ({ tex, size = 56, color, ...r }) => (
  <R {...r} size={size}><Tex tex={tex} size={size} color={color} /></R>
);

/** The purple "3" token: "holds N threes". */
const Tok: React.FC<{ x: number; y: number; s: number; e?: number; sz?: number; color?: string }> = ({ x, y, s, e = NEVER, sz = 42, color = VIO }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  if (f < s || f >= e) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: '50%', background: color, color: '#fff', fontSize: sz * 0.64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})` }}>3</div>;
};
const Toks: React.FC<{ x: number; y: number; n: number; s: number; e?: number; sz?: number; gap?: number; color?: string }> = ({ x, y, n, s, e, sz = 42, gap = 4, color }) => (
  <>{Array.from({ length: n }, (_, i) => <Tok key={i} x={x + i * (sz + gap)} y={y} s={s + i * 6} e={e} sz={sz} color={color} />)}</>
);

/** Brace-free label chip. */
const Chip: React.FC<{ x: number; y: number; s: number; e?: number; color: string; size?: number; children: React.ReactNode; text?: string }> = ({ x, y, s, e, color, size = 44, children, text = '#fff' }) => (
  <R x={x} y={y} s={s} e={e} size={size}><span style={{ background: color, color: text, borderRadius: 999, padding: '6px 26px', fontWeight: 900 }}>{children}</span></R>
);

// ------------------------------------------------------------------ choices
const CH = ['1', '2', '5', '6', '10'];
const CRow: React.FC<{ x: number; y: number; enter: (i: number) => number; size?: number; green?: number; reds?: Record<number, number> }> = ({ x, y, enter, size = 56, green, reds = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.4 }}>
      {CH.map((v, i) => {
        const p = ease(f, enter(i), 10);
        const g = i === 3 && green !== undefined && f >= green;
        const r = reds[i] !== undefined && f >= reds[i];
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: g ? GRN : r ? RED : C.card, color: g || r ? '#fff' : C.ink, borderRadius: 20, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.62, marginRight: 10 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ question cards
const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 16);
  return <span style={{ backgroundImage: `linear-gradient(${C.violetSoft},${C.violetSoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 8px' }}>{children}</span>;
};
const QCard: React.FC<{ base: string; exp: string; x: number; y: number; w: number; size: number; h1?: number; h2?: number; s?: number }> = ({ base, exp, x, y, w, size, h1 = -99, h2 = -99, s = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.55, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, s, 8) }}>
      What is the largest integer <Tex tex="k" size={size * 1.12} /> for which <Hi on={h1}><Tex tex="3^k" size={size * 1.12} /></Hi> divides <Hi on={h2}><Tex tex={`${base}^{${exp}}+1`} size={size * 1.12} /></Hi>?
    </div>
  );
};

// ------------------------------------------------------------------ the ladder
type Rung = { label: string; y: number };
const R6: Rung[] = ['2^1+1', '2^3+1', '2^9+1', '2^{27}+1', '2^{81}+1', '2^{243}+1'].map((label, i) => ({ label, y: 800 - 120 * i }));
const R4: Rung[] = ['17^1+1', '17^3+1', '17^9+1', '17^{27}+1'].map((label, i) => ({ label, y: 770 - 170 * i }));
const Ladder: React.FC<{
  rungs?: Rung[];
  vis?: (i: number) => number; // frame the rung label appears (before: faint bar)
  lit?: (i: number) => number;
  red?: (i: number) => number;
  toks?: (i: number) => { n: number; s: number } | null;
  arrows?: (g: number) => number;
  steps?: (g: number) => number;
  plus?: (g: number) => number;
  style?: React.CSSProperties;
}> = ({ rungs = R6, vis = () => -99, lit = () => NEVER, red = () => NEVER, toks = () => null, arrows = () => NEVER, steps = () => NEVER, plus = () => NEVER, style }) => {
  const f = useCurrentFrame();
  const top = rungs[rungs.length - 1].y, bot = rungs[0].y;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', ...style }}>
      {[170, 610].map((x) => <div key={x} style={{ position: 'absolute', left: x - 5, top: top - 60, width: 10, height: bot - top + 100, borderRadius: 5, background: '#cfd4e2' }} />)}
      {rungs.map((r, i) => {
        const v = ease(f, vis(i), 10);
        const l = ease(f, lit(i), 10), rd = ease(f, red(i), 10);
        const bc = rd > 0 ? RED : l > 0 ? VIO : '#cfd4e2';
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 170, top: r.y - 4, width: 440, height: 8, background: rd > 0 ? RED : l > 0 ? VIO : '#cfd4e2', opacity: 0.35 + 0.65 * Math.max(v, l, rd) }} />
            <div style={{ position: 'absolute', left: 390 - 170, top: r.y - 40, width: 340, height: 80, borderRadius: 40, background: '#fff', border: `${rd > 0 || l > 0 ? 7 : 3}px solid ${bc}`, boxShadow: rd > 0 ? `0 0 ${34 * rd}px ${RED}` : l > 0 ? `0 0 ${26 * l}px ${VIO}88` : 'none', opacity: v, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>
              <Tex tex={r.label} size={48} />
            </div>
            {toks(i) && <Toks x={640} y={r.y - 21} n={toks(i)!.n} s={toks(i)!.s} sz={42} gap={4} />}
          </div>
        );
      })}
      {rungs.slice(0, -1).map((r, g) => {
        const a = ease(f, arrows(g), 10), st = ease(f, steps(g), 10), pl = ease(f, plus(g), 10);
        const y0 = r.y - 28, y1 = rungs[g + 1].y + 28, mid = (r.y + rungs[g + 1].y) / 2;
        return (
          <div key={g}>
            <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: a }}>
              <line x1={100} y1={y0} x2={100} y2={y1 + 14} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
              <path d={`M84 ${y1 + 26} L100 ${y1} L116 ${y1 + 26}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{ position: 'absolute', left: -8, top: mid - 28, width: 84, textAlign: 'right', fontSize: 48, fontWeight: 900, opacity: a }}>×3</div>
            <div style={{ position: 'absolute', left: 170 - 32, top: mid - 32, width: 64, height: 64, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: st, transform: `scale(${0.6 + 0.4 * st})` }}>{g + 1}</div>
            <div style={{ position: 'absolute', left: 640, top: mid - 30, fontSize: 48, fontWeight: 900, color: VIO, opacity: pl }}>+1</div>
          </div>
        );
      })}
    </div>
  );
};
const MINI: React.CSSProperties = { transform: 'translate(30px, 20px) scale(0.5)' };

// ------------------------------------------------------------------ intro
const DIGITS = (2n ** 243n + 1n).toString();
const GROUPS = (() => {
  const g: string[] = [];
  for (let e = DIGITS.length; e > 0; e -= 3) g.unshift(DIGITS.slice(Math.max(0, e - 3), e));
  return g;
})();
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [GROUPS.slice(0, 9), GROUPS.slice(9, 17), GROUPS.slice(17)].map((r, i, a) => r.join(',') + (i < a.length - 1 ? ',' : ''));
  const t1 = L(scene, 1, 0);
  return (
    <>
      <T x={960} y={90} s={0} tex="2^{243}+1" size={84} c w={800} />
      <div style={{ position: 'absolute', left: 0, top: 250, width: 1920, textAlign: 'center', fontSize: 62, fontWeight: 800, lineHeight: 1.3, color: C.ink, opacity: ease(f, 0, 8) }}>
        {rows.map((r, i) => <div key={i}>{r}</div>)}
      </div>
      <Chip x={800} y={650} s={L(scene, 0, 0.35)} color={VIO} size={52}>74 digits</Chip>
      {['÷ 3', '÷ 3', '÷ 3', '…'].map((t, i) => (
        <R key={i} x={340 + i * 230} y={750} s={t1 + 6 + i * 16} size={56}>
          <span style={{ background: i === 3 ? 'transparent' : C.card, borderRadius: 24, padding: '4px 30px', boxShadow: i === 3 ? 'none' : '0 4px 14px rgba(30,40,80,0.1)' }}>{t}</span>
        </R>
      ))}
      <R x={1330} y={630} s={t1 + 78} size={170} color={VIO}>?</R>
    </>
  );
};

// ------------------------------------------------------------------ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard base="2" exp="243" x={150} y={150} w={1620} size={64} h1={L(scene, 1, 0.15)} h2={L(scene, 1, 0.6)} />
    <CRow x={330} y={560} enter={(i) => L(scene, 2, 0.12 + 0.15 * i)} size={64} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <T x={960} y={70} s={0} tex="2^{243}+1" size={72} c w={800} />
      <T x={960} y={190} s={L(scene, 0, 0.05)} tex="3^k=\underbrace{3\times3\times\cdots\times3}_{k\text{ threes}}" size={76} c w={1500} />
      <T x={300} y={470} s={L(scene, 1, 0.1)} tex="18=2\times3\times3" size={72} />
      <Tok x={880} y={495} s={L(scene, 1, 0.5)} sz={56} />
      <Tok x={950} y={495} s={L(scene, 1, 0.62)} sz={56} />
      <T x={1100} y={470} s={L(scene, 1, 0.75)} tex={`k=${tc(VIO, '2')}`} size={72} />
      <div style={{ position: 'absolute', left: 300, top: 650, width: 760, height: 110, border: `5px dashed ${GREY}`, borderRadius: 28, opacity: ease(f, L(scene, 0, 0.6), 10), boxSizing: 'border-box' }} />
      <T x={1110} y={655} s={L(scene, 0, 0.6)} tex="k=\,?" size={72} color={RED} />
    </>
  );
};

const Try: React.FC<{ scene: Scene; base: string; exp: string; choices?: boolean }> = ({ scene, base, exp, choices }) => (
  <>
    <QCard base={base} exp={exp} x={70} y={140} w={1180} size={52} />
    {choices && <CRow x={80} y={460} enter={() => -99} size={46} />}
    <Countdown scene={scene} seconds={5} x={1540} y={470} tick={TICK} />
  </>
);
const Try1: SceneComponent = ({ scene }) => <Try scene={scene} base="2" exp="243" choices />;
const Try2: SceneComponent = ({ scene }) => <Try scene={scene} base="17" exp="27" />;

// ------------------------------------------------------------------ solution 1
const Small: SceneComponent = ({ scene }) => {
  const e5 = L(scene, 5, 0.3);
  const cnt = [0.02, 0.14, 0.26].map((t) => L(scene, 5, t));
  return (
    <>
      <Ladder
        vis={(i) => [L(scene, 1, 0.3), L(scene, 2, 0.3), L(scene, 3, 0.1), NEVER, NEVER, NEVER][i]}
        arrows={(g) => [NEVER, L(scene, 2, 0.1), L(scene, 3, 0)][g] ?? NEVER}
        toks={(i) => [{ n: 1, s: L(scene, 1, 0.7) }, { n: 2, s: L(scene, 2, 0.8) }, { n: 3, s: L(scene, 4, 0.6) }][i] ?? null}
      />
      {cnt.map((s, i) => <R key={i} x={820} y={780 - 120 * i - 30} s={s} size={56} color={VIO}>{i + 1}</R>)}
      <T x={PX} y={190} s={L(scene, 1, 0.4)} e={e5} tex="2^1+1=3" size={64} />
      <T x={PX} y={330} s={L(scene, 2, 0.5)} e={e5} tex="2^3+1=9=3\times3" size={64} />
      <T x={PX} y={470} s={L(scene, 3, 0.5)} e={e5} tex="2^9+1=513" size={64} />
      <T x={PX} y={610} s={L(scene, 4, 0.05)} e={e5} tex={`513=27\\times${tc(GREY, '19')}=3\\times3\\times3\\times${tc(GREY, '19')}`} size={50} />
      <R x={PX} y={380} s={e5 + 20} size={84} color={VIO} style={{ lineHeight: 1.2 }}>Always +1?<br />Why?</R>
    </>
  );
};

const Factor: SceneComponent = ({ scene }) => {
  const e1 = L(scene, 1, 0), e2 = L(scene, 2, 0);
  return (
    <>
      <Ladder
        rungs={[{ label: '2^3+1', y: 640 }, { label: '2^9+1', y: 330 }]}
        arrows={() => -99}
      />
      <Toks x={346} y={692} n={2} s={-99} />
      <Toks x={323} y={382} n={3} s={-99} />
      <T x={660} y={130} s={0} e={e1} tex="2^9=(2^3)^3" size={68} />
      <T x={660} y={260} s={L(scene, 0, 0.55)} e={e1} tex="2^9=2^3\times2^3\times2^3" size={56} />
      <T x={660} y={130} s={L(scene, 1, 0.1)} e={e2} tex="x=2^{\text{exponent}}" size={64} />
      <T x={660} y={250} s={L(scene, 1, 0.5)} e={e2} tex="x+1\ \longrightarrow\ x^3+1" size={64} />
      <T x={660} y={180} s={e2 + 20} tex={`x^3+1=${tc(VIO, '(x+1)')}\\,${tc(ORA, '(x^2-x+1)')}`} size={64} />
      <T x={660} y={360} s={L(scene, 3, 0.1)} tex="x^3\ \cancel{-x^2}\ \cancel{+x}\ \cancel{+x^2}\ \cancel{-x}\ +1=x^3+1" size={56} />
      <T x={660} y={520} s={L(scene, 4, 0.1)} tex={tc(VIO, 'x+1')} size={64} />
      <R x={880} y={522} s={L(scene, 4, 0.1)} size={48}>old 3s</R>
      <Toks x={1130} y={532} n={2} s={L(scene, 4, 0.2)} sz={44} />
      <T x={660} y={660} s={L(scene, 4, 0.55)} tex={tc(ORA, 'x^2-x+1')} size={64} />
      <R x={1080} y={662} s={L(scene, 4, 0.55)} size={48}>new 3s: <span style={{ color: RED }}>?</span></R>
    </>
  );
};

const One: SceneComponent = ({ scene }) => {
  const e4 = L(scene, 4, 0), e5 = L(scene, 5, 0);
  return (
    <>
      <T x={300} y={130} s={0} e={e4} tex="x^2-x+1=(x+1)^2-3x" size={68} />
      <T x={300} y={270} s={L(scene, 1, 0.1)} e={e4} tex={`(x+1)^2-3x=x^2${tc(VIO, '+2x')}+1${tc(RED, '-3x')}=x^2-x+1`} size={60} />
      <T x={300} y={450} s={L(scene, 2, 0.1)} e={e4} tex="(x+1)^2" size={68} />
      <Toks x={640} y={462} n={2} s={L(scene, 2, 0.3)} e={e4} sz={48} />
      <R x={780} y={458} s={L(scene, 2, 0.5)} e={e4} size={48}><span style={{ color: C.muted }}>at least</span></R>
      <R x={300} y={580} s={L(scene, 2, 0.7)} e={e4} size={48} color={C.muted}>bottom rung: x + 1 = 3,<br />and every step keeps it</R>
      <T x={1180} y={450} s={L(scene, 3, 0.1)} e={e4} tex="3x" size={68} />
      <Tok x={1310} y={462} s={L(scene, 3, 0.35)} e={e4} sz={48} />
      <R x={1180} y={580} s={L(scene, 3, 0.5)} e={e4} size={48} color={C.muted}>x = 2 × 2 × … no 3 inside</R>
      {[
        { tex: '(x+1)^2', y: 170, nine: true },
        { tex: '3x', y: 320, nine: false },
      ].map(({ tex, y, nine }) => (
        <React.Fragment key={tex}>
          <T x={300} y={y} s={e4 + 8} e={e5} tex={tex} size={72} />
          <R x={720} y={y} s={L(scene, 4, 0.08)} e={e5} size={68}>÷ 3 <span style={{ color: GRN }}>✓</span></R>
          <R x={1060} y={y} s={L(scene, 4, 0.32)} e={e5} size={68}>÷ 9 <span style={{ color: nine ? GRN : RED }}>{nine ? '✓' : '✗'}</span></R>
        </React.Fragment>
      ))}
      <R x={300} y={520} s={L(scene, 4, 0.6)} e={e5} size={72} color={VIO}>
        <span style={{ border: `6px solid ${VIO}`, borderRadius: 28, padding: '10px 34px', display: 'inline-flex', alignItems: 'center', gap: 24 }}><Tex tex="(x+1)^2-3x:" size={72} color={C.ink} /> exactly one <Tok3 /></span>
      </R>
      <T x={300} y={180} s={e5 + 8} tex="x=8:\ \ (x+1)^2-3x" size={68} />
      <T x={300} y={310} s={L(scene, 5, 0.3)} tex="=9^2-3\cdot8=81-24=57=3\times19" size={68} />
      <T x={300} y={480} s={L(scene, 5, 0.75)} tex="2^9+1=513=9\times57" size={64} />
    </>
  );
};
const Tok3: React.FC = () => <span style={{ display: 'inline-flex', width: 64, height: 64, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 42, fontWeight: 900, alignItems: 'center', justifyContent: 'center' }}>3</span>;

const Climb: SceneComponent = ({ scene }) => {
  const lg = [0.05, 0.22, 0.4, 0.58, 0.78].map((t) => L(scene, 1, t));
  return (
    <>
      <Ladder
        lit={(i) => (i === 0 ? L(scene, 0, 0.3) : lg[i - 1])}
        arrows={(g) => lg[g] - 4}
        steps={(g) => lg[g] + 2}
        plus={(g) => lg[g] + 6}
        toks={(i) => (i === 0 ? { n: 1, s: L(scene, 0, 0.5) } : i === 1 ? { n: 2, s: lg[0] + 14 } : i === 2 ? { n: 3, s: lg[1] + 14 } : i === 5 ? { n: 6, s: L(scene, 3, 0.35) } : null)}
      />
      <R x={PX} y={180} s={lg[4] + 10} size={64} color={VIO}>5 steps</R>
      <R x={PX + 40} y={300} s={L(scene, 2, 0.3)} size={110}>
        <span style={{ background: C.card, borderRadius: 28, padding: '10px 50px', boxShadow: '0 6px 24px rgba(30,40,80,0.1)' }}>1</span>
      </R>
      <R x={PX + 40} y={458} s={L(scene, 2, 0.3)} size={40} color={C.muted}>start</R>
      <R x={PX + 400} y={300} s={L(scene, 2, 0.6)} size={110}>
        <span style={{ background: C.card, borderRadius: 28, padding: '10px 50px', boxShadow: '0 6px 24px rgba(30,40,80,0.1)' }}>5</span>
      </R>
      <R x={PX + 400} y={458} s={L(scene, 2, 0.6)} size={40} color={C.muted}>steps</R>
      <T x={PX} y={510} s={L(scene, 3, 0.1)} tex={`1+5=${tc(GRN, '6')}`} size={96} />
      <CRow x={PX} y={680} enter={() => -99} size={52} green={L(scene, 3, 0.5)} />
      <Answer x={1700} y={330} value="D" start={END(scene, 3)} chime={CHIME} />
    </>
  );
};

// ------------------------------------------------------------------ solution 2
const Bracket: React.FC<{ x: number; y: number; s: number; size?: number; lit?: boolean; plus?: boolean }> = ({ x, y, s, size = 56, lit, plus }) => (
  <R x={x} y={y} s={s} size={size}>
    <span style={{ background: lit ? C.violetSoft : 'transparent', borderRadius: 16, padding: '2px 12px' }}><Tex tex={lit ? `(${tc(VIO, '9')}-1)` : '(9-1)'} size={size} /></span>
    {plus && null}
  </R>
);
const Setup: SceneComponent = ({ scene }) => {
  const s2 = L(scene, 2, 0.15);
  return (
    <>
      <T x={960} y={110} s={0} tex="243=3\times81" size={64} c w={1200} />
      <T x={960} y={220} s={L(scene, 1, 0.05)} tex="2^{243}=(2^3)^{81}=8^{81}" size={64} c w={1200} />
      <T x={960} y={330} s={L(scene, 1, 0.65)} tex={`8=${tc(VIO, '9')}-1`} size={64} c w={1200} />
      <div style={{ position: 'absolute', left: 0, top: 460, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, opacity: ease(useCurrentFrame(), s2, 10) }}>
        <Tex tex="\underbrace{(9-1)(9-1)(9-1)\cdots(9-1)}_{81\text{ brackets}}" size={64} />
        <span style={{ border: `6px solid ${GRN}`, borderRadius: 22, padding: '2px 20px', marginBottom: 64 }}><Tex tex="+\,1" size={64} /></span>
      </div>
      <T x={300} y={710} s={L(scene, 3, 0.4)} tex={`${tc(RED, '-1')},\\ ${tc(VIO, '9')},\\ ${tc(RED, '-1')},\\ \\dots,\\ ${tc(RED, '-1')}`} size={56} />
      <T x={1060} y={710} s={L(scene, 3, 0.6)} tex={`${tc(VIO, '9')},\\ ${tc(VIO, '9')},\\ ${tc(RED, '-1')},\\ \\dots,\\ ${tc(RED, '-1')}`} size={56} />
      <R x={960} y={795} s={L(scene, 3, 0.8)} size={44} c w={900} color={C.muted}>add every way</R>
    </>
  );
};

const Pieces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ys = [270, 375, 480, 585, 695];
  const sl = [200, 390, 580, 770];
  const l1 = L(scene, 1, 0.1), l1e = L(scene, 1, 0.95);
  const slide = Math.min(3, Math.max(0, Math.floor(((f - l1) / (l1e - l1)) * 4)));
  const hdr = { color: C.muted, fontSize: 34, fontWeight: 800 } as const;
  return (
    <>
      {/* bracket row */}
      {sl.map((x, i) => <Bracket key={i} x={x + 420} y={106} s={0} size={48} lit={f >= l1 && f < l1e + 12 && slide === i} />)}
      <R x={1388} y={112} s={0} size={48}><Tex tex="\cdots" size={48} /></R>
      <Bracket x={1470} y={106} s={0} size={48} />
      <R x={1670} y={108} s={0} size={48}><span style={{ border: `4px solid ${GRN}`, borderRadius: 14, padding: '0 14px' }}><Tex tex="+\,1" size={48} /></span></R>
      <R x={90} y={200} s={4} size={34} color={C.muted}>9s picked</R>
      <R x={270} y={200} s={4} size={34} color={C.muted}>ways</R>
      <R x={1085} y={200} s={4} size={34} color={C.muted}>piece</R>
      <R x={1560} y={200} s={4} size={34} color={C.muted}>3s it holds</R>
      {['0', '1', '2', '3'].map((v, i) => <R key={v} x={110} y={ys[i]} s={[L(scene, 0, 0), L(scene, 1, 0), L(scene, 3, 0), L(scene, 5, 0)][i]} size={56} color={VIO}>{v}</R>)}
      <R x={110} y={ys[4]} s={L(scene, 6, 0.55)} size={44} color={VIO}>4+</R>
      {/* row 0 */}
      <T x={270} y={ys[0]} s={L(scene, 0, 0.1)} tex="1" size={52} />
      <T x={1085} y={ys[0]} s={L(scene, 0, 0.2)} tex="(-1)^{81}=-1" size={52} />
      <R x={1560} y={ys[0] + 4} s={L(scene, 0, 0.6)} size={40} color={GRN}>cancels the +1</R>
      {/* row 1 */}
      <T x={270} y={ys[1]} s={l1} tex="81\text{ ways},\ (-1)^{80}=1" size={48} />
      <T x={1085} y={ys[1]} s={L(scene, 2, 0.1)} tex="+81\times9=729" size={52} />
      <Toks x={1560} y={ys[1] + 8} n={6} s={L(scene, 2, 0.6)} sz={40} gap={4} />
      {/* row 2 */}
      <T x={270} y={ys[2]} s={L(scene, 3, 0.1)} tex="81\times80\div2=81\times40" size={48} />
      <T x={1085} y={ys[2]} s={L(scene, 4, 0.1)} tex="-81\times40\times9^2" size={48} />
      <T x={1560} y={ys[2]} s={L(scene, 4, 0.5)} tex="4+4=8" size={50} color={VIO} />
      {/* row 3 */}
      <T x={270} y={ys[3]} s={L(scene, 5, 0.1)} tex="81\times80\times79\div6=27\times3160" size={48} />
      <T x={1085} y={ys[3]} s={L(scene, 6, 0.05)} tex="+27\times3160\times9^3" size={48} />
      <T x={1560} y={ys[3]} s={L(scene, 6, 0.3)} tex="3+6=9" size={50} color={VIO} />
      {/* row 4 */}
      <T x={1085} y={ys[4]} s={L(scene, 6, 0.55)} tex="\cdots\times9^4,\ \ 9^4=3^8" size={48} />
      <R x={1560} y={ys[4] + 4} s={L(scene, 6, 0.7)} size={44} color={VIO}>8 or more</R>
      {f > 0 && null}
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <T x={960} y={120} s={0} tex="2^{243}+1=729+(\text{pieces that }3^8\text{ divides})" size={56} c w={1700} />
      <R x={200} y={235} s={L(scene, 0, 0.45)} size={48}><Tex tex="3^7" size={56} /> divides the other pieces <span style={{ color: GRN }}>✓</span></R>
      <R x={1080} y={235} s={L(scene, 0, 0.75)} size={48}><Tex tex="3^7" size={56} /> divides <Tex tex="729=3^6" size={56} /> <span style={{ color: RED }}>✗</span></R>
      <R x={260} y={355} s={L(scene, 1, 0.1)} size={64}><Tex tex="3^6" size={68} /> <span style={{ color: GRN, marginRight: 90 }}>✓</span><Tex tex="3^7" size={68} /> <span style={{ color: RED }}>✗</span></R>
      <CRow x={260} y={470} enter={() => -99} size={52} green={L(scene, 1, 0.4)} />
      <Answer x={1700} y={440} value="D" start={END(scene, 1)} chime={CHIME} />
      {f >= L(scene, 2, 0) && <div style={{ position: 'absolute', left: 190, top: 575, width: 1540, height: 240, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.1)', opacity: ease(f, L(scene, 2, 0), 10) }} />}
      <R x={240} y={592} s={L(scene, 2, 0.15)} size={44}>exponent 3, 9, 27, 81, …: <span style={{ color: VIO }}>climb</span></R>
      <R x={240} y={668} s={L(scene, 2, 0.5)} size={44}>odd multiple of 3, like 45: <Tex tex="2^{45}+1=(9-1)^{15}+1" size={44} /></R>
      <R x={240} y={742} s={L(scene, 2, 0.7)} size={44}><Tex tex="\text{first piece }15\times9=135=27\times5\text{: three }3\text{s}" size={44} /></R>
    </>
  );
};

// ------------------------------------------------------------------ traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const reds = { 0: L(scene, 0, 0.3), 1: L(scene, 1, 0.3), 2: L(scene, 2, 0.3), 4: L(scene, 3, 0.3) };
  const e = [L(scene, 1, 0), L(scene, 2, 0), L(scene, 3, 0)];
  return (
    <>
      <CRow x={400} y={130} enter={() => -99} size={52} green={-99} reds={reds} />
      {/* line 0 and 1: divide, then stop */}
      <T x={200} y={330} s={L(scene, 0, 0.1)} e={e[0]} tex="(2^{243}+1)\div 3" size={64} />
      <R x={940} y={330} s={L(scene, 0, 0.3)} e={e[0]} size={64} color={GRN}>✓</R>
      <Chip x={1080} y={335} s={L(scene, 0, 0.55)} e={e[0]} color={RED} size={50}>STOP</Chip>
      <R x={1400} y={330} s={L(scene, 0, 0.7)} e={e[0]} size={56}>count: <span style={{ color: VIO }}>1</span></R>
      <Tok x={1000} y={470} s={L(scene, 0, 0.7)} e={e[0]} sz={64} />
      <T x={200} y={330} s={L(scene, 1, 0.05)} e={e[1]} tex="(2^{243}+1)\div 9" size={64} />
      <R x={940} y={330} s={L(scene, 1, 0.25)} e={e[1]} size={64} color={GRN}>✓</R>
      <Chip x={1080} y={335} s={L(scene, 1, 0.4)} e={e[1]} color={RED} size={50}>STOP</Chip>
      <R x={1400} y={330} s={L(scene, 1, 0.5)} e={e[1]} size={56}>count: <span style={{ color: VIO }}>2</span></R>
      <Toks x={1000} y={470} n={2} s={L(scene, 1, 0.5)} e={e[1]} sz={64} />
      <R x={1250} y={560} s={L(scene, 1, 0.8)} e={e[1]} size={56} color={GRN}>keep dividing →</R>
      {/* line 2 and 3: ladder, only the end rungs labelled */}
      {f >= e[1] && (
        <Ladder
          rungs={R6.map((r, i) => ({ ...r, y: 780 - 90 * i }))}
          style={{ opacity: ease(f, e[1] + 6, 10) }}
          vis={(i) => (i === 0 || i === 5 ? -99 : NEVER)}
          steps={(g) => L(scene, 2, 0.12 + 0.1 * g)}
          red={(i) => (i === 0 ? L(scene, 2, 0.55) : NEVER)}
        />
      )}
      <Tok x={640} y={754} s={L(scene, 2, 0.6)} sz={52} color={RED} />
      <R x={640} y={530} s={L(scene, 2, 0.3)} size={52} color={VIO}>↑ 5 steps</R>
      <T x={980} y={330} s={L(scene, 2, 0.35)} e={e[2]} tex={`${tc(RED, '5')}\\ \\text{vs}\\ 1+5`} size={72} />
      <R x={980} y={330} s={L(scene, 3, 0.1)} size={72}><Tex tex={`5\\times2=${tc(RED, '10')}`} size={72} /> <span style={{ color: RED }}>✗</span></R>
      <R x={980} y={520} s={L(scene, 3, 0.6)} size={52}>each step: exactly one <Tok3 /></R>
    </>
  );
};

// ------------------------------------------------------------------ variant
const VQ: SceneComponent = ({ scene }) => (
  <QCard base="17" exp="27" x={150} y={250} w={1620} size={64} h2={L(scene, 1, 0.15)} />
);
const VA: SceneComponent = ({ scene }) => (
  <>
    <Ladder
      rungs={R4}
      vis={() => -99}
      arrows={(g) => L(scene, 2, 0.1 + 0.18 * g)}
      steps={(g) => L(scene, 2, 0.2 + 0.18 * g)}
      plus={(g) => L(scene, 2, 0.3 + 0.18 * g)}
      red={(i) => (i === 0 ? L(scene, 4, 0.3) : NEVER)}
      toks={(i) => (i === 0 ? { n: 2, s: L(scene, 0, 0.6) } : i === 3 ? { n: 5, s: L(scene, 3, 0.5) } : null)}
    />
    <T x={PX} y={170} s={L(scene, 0, 0.1)} tex="17+1=18=2\times3\times3" size={64} />
    <R x={PX} y={310} s={L(scene, 1, 0.3)} size={50}>3 divides 18 <span style={{ color: GRN }}>✓</span></R>
    <R x={PX} y={390} s={L(scene, 1, 0.55)} size={50}>3 divides 17 <span style={{ color: RED }}>✗</span></R>
    <R x={PX} y={470} s={L(scene, 1, 0.8)} size={50}>so <Tex tex="3x" size={50} /> has one 3</R>
    <T x={PX} y={580} s={L(scene, 3, 0.1)} tex={`2+3=${tc(GRN, '5')}`} size={88} />
    <Answer x={1700} y={640} value="5" start={END(scene, 3)} chime={CHIME} />
    <R x={PX} y={730} s={L(scene, 4, 0.1)} size={64} color={RED}><Tex tex="1+3=4" size={64} color={RED} /> ✗</R>
  </>
);

const Recap: SceneComponent = ({ scene }) => (
  <>
    <T x={300} y={150} s={L(scene, 0, 0.1)} tex="x+1\ \longrightarrow\ x^3+1" size={80} />
    <Chip x={300} y={290} s={L(scene, 0, 0.45)} color={VIO} size={56}>+1 three</Chip>
    <R x={300} y={410} s={L(scene, 0, 0.7)} size={52} color={C.muted}>if <Tex tex="3" size={52} /> divides <Tex tex="x+1" size={52} /></R>
    <T x={300} y={540} s={L(scene, 1, 0.1)} tex={`2^{243}+1:\\ ${tc(VIO, '1')}+${tc(ORA, '5')}`} size={68} />
    <T x={300} y={650} s={L(scene, 1, 0.5)} tex={`17^{27}+1:\\ ${tc(VIO, '2')}+${tc(ORA, '3')}`} size={68} />
    <R x={1200} y={560} s={L(scene, 1, 0.6)} size={44} color={C.muted}>bottom + steps</R>
    <SignOff start={L(scene, 2, 0.1)} text="You have got this!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-small': Small,
  'sol1-factor': Factor,
  'sol1-one': One,
  'sol1-climb': Climb,
  'sol2-setup': Setup,
  'sol2-pieces': Pieces,
  'sol2-finish': Finish,
  traps: Traps,
  'variant-q': VQ,
  try2: Try2,
  'variant-a': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the intro's picture: the number, its 74 digits, ÷3 again and again. No ladder, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['When Does', <span key="b">It <span style={{ color: RED }}>Stop?</span></span>]}>
    <div style={{ width: 660, height: 720, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, whiteSpace: 'nowrap' }}>
      <Tex tex="2^{243}+1" size={110} />
      <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.25, textAlign: 'center', color: C.muted }}>
        {[0, 5, 10, 15, 20].map((i) => <div key={i}>{GROUPS.slice(i, i + 5).join(',') + (i < 20 ? ',' : '')}</div>)}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 64, fontWeight: 900 }}>
        {[0, 1, 2].map((i) => <span key={i} style={{ background: C.card, borderRadius: 22, padding: '2px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>÷3</span>)}
        … <span style={{ color: RED, fontSize: 96, lineHeight: 1 }}>?</span>
      </div>
    </div>
  </ThumbFrame>
);
