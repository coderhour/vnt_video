import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-unit-fractions-nine-solutions';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // x
const VIO = C.violet; // y
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const X_ = '{\\color{#0cc281}x}';
const Y_ = '{\\color{#7b61ff}y}';
const EQ = (n: string) => `\\dfrac{1}{${X_}}+\\dfrac{1}{${Y_}}=\\dfrac{1}{${n}}`;
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);

// ---------- helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 64, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 52, w, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined, textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; h?: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number }> = ({ x, y, w, h, children, border, size = 50, t = 0, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
  </H>
);
/** A small box (chip) with text/tex inside. */
const Chip: React.FC<{ x: number; y: number; w?: number; h?: number; t?: number; out?: number; color?: string; fill?: string; dashed?: boolean; size?: number; textColor?: string; children: React.ReactNode }> = ({ x, y, w = 96, h = 72, t = 0, out, color = C.line, fill = C.card, dashed, size = 48, textColor = INK, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: dashed ? 'transparent' : fill, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 800, color: textColor, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
const Strike: React.FC<{ x: number; y: number; w: number; t: number }> = ({ x, y, w, t }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 10);
  return p <= 0 ? null : <div style={{ position: 'absolute', left: x, top: y, width: w * p, height: 8, borderRadius: 4, background: RED }} />;
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

const CHOICES = [30, 31, 32, 34, 36];
/** Choice chips; `pulses[i]` = frame each chip pulses; `hi` lights one green from frame `t`. */
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; pulses?: (i: number) => number; hi?: number; t?: number }> = ({ x, y, size = 50, start = () => 0, pulses, hi, t = 0 }) => {
  const f = useCurrentFrame();
  const hl = hi !== undefined ? ease(f, t, 12) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.4 }}>
      {CHOICES.map((c, i) => {
        const on = hi === i ? hl : 0;
        const sc = pulses ? 1 + 0.12 * pulse(f, pulses(i), 18) : 1;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), transform: `scale(${sc})`, background: on > 0 ? `rgba(33,196,93,${0.2 + 0.5 * on})` : C.card, border: on > 0 ? `4px solid ${OK}` : '4px solid transparent', borderRadius: size * 0.4, padding: `${size * 0.2}px ${size * 0.45}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro: two equation cards ----------
const EqCard: React.FC<{ x: number; y: number; n: string; sc?: number; border?: string; q?: number }> = ({ x, y, n, sc = 1, border = C.line, q = -100 }) => {
  const f = useCurrentFrame();
  const qs = pop(f, q);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 760, height: 380, boxSizing: 'border-box', background: C.card, border: `6px solid ${border}`, borderRadius: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${sc})`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={{ fontSize: 60, fontWeight: 900, color: C.muted, marginBottom: 14 }}>n = {n}</div>
      <Tex tex={EQ(n === '6' ? '6' : '{97}')} size={84} />
      {qs > 0 && <div style={{ position: 'absolute', right: 26, top: 14, fontSize: 96, fontWeight: 900, color: VIO, transform: `scale(${qs})` }}>?</div>}
    </div>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <EqCard x={110} y={250} n="6" sc={1 + 0.06 * pulse(f, s(0, 0.55), 20)} q={s(1, 0.1)} />
      <EqCard x={1050} y={250} n="97" sc={1 + 0.06 * pulse(f, s(0, 0.9), 20)} q={s(1, 0.1)} />
      <div style={{ position: 'absolute', left: 960, top: 410, transform: 'translateX(-50%)', fontSize: 64, fontWeight: 900, color: C.muted }}>or</div>
      <div style={{ position: 'absolute', left: 960, top: 670, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>x and y are positive integers</div>
    </>
  );
};

// ---------- question card (question scene, pause card, variant) ----------
const QCard: React.FC<{ x: number; y: number; w: number; m0?: number; m1?: number; m2?: number }> = ({ x, y, w, m0 = -100, m1 = -100, m2 = -100 }) => {
  const f = useCurrentFrame();
  const g = ease(f, m0, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 46, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      For a positive integer <Tex tex="n" size={56} />, the equation{' '}
      <span style={{ background: `rgba(12,194,129,${0.18 * g})`, borderRadius: 14, padding: '0 10px', whiteSpace: 'nowrap' }}>
        <Tex tex="\dfrac{1}{x}+\dfrac{1}{y}=\dfrac{1}{n}" size={60} />
      </span>{' '}
      has some number of solutions in positive integers <Tex tex="(x,\,y)" size={56} />,{' '}
      <Mark on={m1}>
        where <Tex tex="(x,\,y)" size={56} /> and <Tex tex="(y,\,x)" size={56} /> count as different
      </Mark>
      . <Mark on={m2}>
        For how many integers <Tex tex="n\le100" size={56} /> are there exactly <Tex tex="9" size={56} /> solutions?
      </Mark>
    </div>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={110} y={120} w={1700} m0={s(0, 0.5)} m1={s(1, 0.3)} m2={s(2, 0.15)} />
      <ChoiceRow x={110} y={690} size={56} start={(i) => s(3, i * 0.19)} pulses={(i) => s(3, i * 0.19 + 0.02)} />
    </>
  );
};

// ---------- asked ----------
const ASKED = [
  { tex: '\\dfrac13+\\dfrac16=\\dfrac12', pr: '(3,\\,6)' },
  { tex: '\\dfrac16+\\dfrac13=\\dfrac12', pr: '(6,\\,3)' },
  { tex: '\\dfrac14+\\dfrac14=\\dfrac12', pr: '(4,\\,4)' },
];
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tag x={110} y={130} t={s(0, 0.05)} size={64} color={C.muted}>n = 2</Tag>
      {ASKED.map((r, i) => (
        <H key={i} t={s(0, 0.25 + i * 0.25)}>
          <Tx x={110} y={210 + i * 175} tex={r.tex} size={56} />
          <Tx x={1000} y={235 + i * 175} tex={r.pr} size={72} />
        </H>
      ))}
      <Tag x={1300} y={235} t={s(1, 0.1)} size={64} color={OK}>3 solutions</Tag>
      <H t={s(1, 0.55)}>
        <div style={{ position: 'absolute', left: 110, top: 735, background: VIO, color: '#fff', borderRadius: 999, padding: '14px 40px', fontSize: 56, fontWeight: 900 }}>
          goal: exactly 9 solutions, n ≤ 100
        </div>
      </H>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={70} y={110} w={1340} />
    <ChoiceRow x={70} y={740} size={46} />
    <Countdown scene={scene} seconds={5} x={1660} y={500} tick={TICK} />
  </>
);
const VCard: React.FC<{ x: number; y: number; w: number; m?: number }> = ({ x, y, w, m = -100 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 46, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    Same equation <Tex tex="\dfrac{1}{x}+\dfrac{1}{y}=\dfrac{1}{n}" size={60} />. For how many integers <Mark on={m}><Tex tex="n\le60" size={56} /></Mark> does it have exactly <Mark on={m}><Tex tex="15" size={56} /></Mark> solutions in positive integers?
    <div style={{ marginTop: 10, color: C.muted, fontSize: 44 }}>
      (<Tex tex="x,\,y" size={50} />) and (<Tex tex="y,\,x" size={50} />) count as different
    </div>
  </div>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={90} y={170} w={1220} />
    <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return <VCard x={160} y={170} w={1600} m={s(1, 0.35)} />;
};

// ---------- sol1-clear ----------
const Clear: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const ys = [125, 290, 435, 530, 620, 715];
  const cell = (x: number, y: number, tex: string, t: number, c = INK) => (
    <H t={t} out={s(4, 0)}>
      <div style={{ position: 'absolute', left: x, top: y, width: 150, height: 96, boxSizing: 'border-box', border: `4px solid ${C.line}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex={tex} size={56} color={c} />
      </div>
    </H>
  );
  const f = useCurrentFrame();
  const barW = 640;
  return (
    <>
      <H t={s(0, 0.2)}>
        <Tx x={100} y={ys[0]} tex={EQ('6')} size={56} />
        <Card x={720} y={ys[0] + 20} w={250} size={46} border={VIO}>n = 6</Card>
      </H>
      <Tag x={1100} y={ys[1] + 10} t={s(1, 0.1)} out={s(4, 0)} size={52} color={VIO}>× 6xy on every term</Tag>
      <H t={s(1, 0.2)}>
        <Tx x={100} y={ys[1]} tex={`\\dfrac{6\\cancel{${X_}}${Y_}}{\\cancel{${X_}}}+\\dfrac{6${X_}\\cancel{${Y_}}}{\\cancel{${Y_}}}=\\dfrac{\\cancel{6}${X_}${Y_}}{\\cancel{6}}`} size={56} />
      </H>
      <H t={s(1, 0.7)}>
        <Tx x={100} y={ys[2]} tex={`6${Y_}+6${X_}=${X_}${Y_}`} size={64} />
      </H>
      <H t={s(2, 0.2)}>
        <Tx x={100} y={ys[3]} tex={`${X_}${Y_}-6${X_}-6${Y_}=0`} size={64} />
      </H>
      <H t={s(2, 0.65)}>
        <Tx x={100} y={ys[4]} tex={`${X_}${Y_}-6${X_}-6${Y_}\\,{\\color{#f59f0a}+36}={\\color{#f59f0a}36}`} size={64} />
      </H>
      <H t={s(3, 0.2)}>
        <div style={{ position: 'absolute', left: 100, top: ys[5] - 10, border: `6px solid ${OK}`, borderRadius: 24, padding: '8px 40px', background: 'rgba(33,196,93,0.1)' }}>
          <Tx x={0} y={0} tex="" />
          <Tex tex={`(${X_}-6)(${Y_}-6)=36`} size={72} />
        </div>
      </H>
      {/* 2 x 2 multiplication table */}
      {[
        [1230, 560, X_, s(3, 0.5), INK],
        [1380, 560, '-6', s(3, 0.5), INK],
        [1080, 656, Y_, s(3, 0.55), INK],
        [1080, 752, '-6', s(3, 0.55), INK],
        [1230, 656, `${X_}${Y_}`, s(3, 0.7), INK],
        [1380, 656, `-6${Y_}`, s(3, 0.75), INK],
        [1230, 752, `-6${X_}`, s(3, 0.8), INK],
        [1380, 752, '{\\color{#f59f0a}+36}', s(3, 0.85), INK],
      ].map(([x, y, tex, t, c], i) => <span key={i}>{cell(x as number, y as number, tex as string, t as number, c as string)}</span>)}
      {/* bar for 1/6 */}
      <H t={s(4, 0.1)}>
        <Tx x={1050} y={185} tex="\dfrac16" size={52} />
        <div style={{ position: 'absolute', left: 1160, top: 165, width: barW, height: 160, display: 'flex', borderRadius: 18, overflow: 'hidden', border: `5px solid ${INK}`, boxSizing: 'border-box' }}>
          <div style={{ width: '40%', background: GRN, opacity: 0.85, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Tex tex="\dfrac1x" size={48} color="#fff" />
          </div>
          <div style={{ width: '60%', background: VIO, opacity: 0.85, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Tex tex="\dfrac1y" size={48} color="#fff" />
          </div>
        </div>
      </H>
      <H t={s(4, 0.45)}>
        <Tx x={1050} y={362} tex={`\\dfrac{1}{${X_}}<\\dfrac16\\;\\Rightarrow\\;${X_}>6`} size={60} />
      </H>
      <H t={s(4, 0.75)}>
        <Tx x={1050} y={540} tex={`${X_}-6>0,\\;\\;${Y_}-6>0`} size={56} color={OK} />
      </H>
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};

// ---------- sol1-nine ----------
const NINE = [
  ['1', '36', '7', '42'],
  ['2', '18', '8', '24'],
  ['3', '12', '9', '18'],
  ['4', '9', '10', '15'],
  ['6', '6', '12', '12'],
  ['9', '4', '15', '10'],
  ['12', '3', '18', '9'],
  ['18', '2', '24', '8'],
  ['36', '1', '42', '7'],
];
const ResultCard: React.FC<{ x: number; y: number; n: string; res: string; sub: React.ReactNode; t: number; big?: string; win?: boolean }> = ({ x, y, n, res, sub, t, big, win }) => {
  const f = useCurrentFrame();
  const q = pop(f, t);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 760, height: 520, boxSizing: 'border-box', background: C.card, border: `6px solid ${win ? OK : RED}`, borderRadius: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>n = {n}</div>
      <Tex tex={EQ(n === '6' ? '6' : '{97}')} size={70} />
      <div style={{ marginTop: 10, fontSize: 50, fontWeight: 800, textAlign: 'center' }}>{sub}</div>
      {q > 0 && <div style={{ fontSize: 110, fontWeight: 900, color: win ? OK : RED, transform: `scale(${q})`, lineHeight: 1 }}>{big ?? res}</div>}
    </div>
  );
};
const Nine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const cx = [110, 700, 1290];
  return (
    <>
      <H t={0} out={s(3, 0.2)}>
        <div style={{ position: 'absolute', left: 960, top: 130, transform: 'translateX(-50%)', border: `6px solid ${OK}`, borderRadius: 24, padding: '8px 40px', background: 'rgba(33,196,93,0.1)' }}>
          <Tex tex={`(${X_}-6)(${Y_}-6)=36`} size={72} />
        </div>
      </H>
      <H t={s(0, 0.5)} out={s(1, 0.3)}>
        <Tx x={960} y={300} tex="d\times\dfrac{36}{d}=36" size={60} center />
      </H>
      <H t={s(1, 0.4)} out={s(3, 0.2)}>
        <Tx x={960} y={265} tex={`${X_}=6+1=7,\\;\\;${Y_}=6+36=42`} size={60} center />
      </H>
      {NINE.map((r, i) => {
        const t = i === 0 ? s(1, 0.7) : s(2, 0.05 + (i - 1) * 0.08);
        return (
          <H key={i} t={t} out={s(3, 0.2)}>
            <Chip x={cx[i % 3]} y={395 + Math.floor(i / 3) * 115} w={560} h={100} size={52} color={i === 0 ? OK : C.line}>
              <Tex tex={`${r[0]}\\!\\times\\!${r[1]}\\to(${r[2]},\\,${r[3]})`} size={52} />
            </Chip>
          </H>
        );
      })}
      <H t={s(2, 0.88)} out={s(3, 0.2)}>
        <div style={{ position: 'absolute', left: 960, top: 745, transform: 'translateX(-50%)', background: OK, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>9 solutions ✓</div>
      </H>
      <H t={s(3, 0.2)}>
        <div style={{ position: 'absolute', left: 960, top: 130, transform: 'translateX(-50%)', border: `6px solid ${OK}`, borderRadius: 24, padding: '8px 40px', background: 'rgba(33,196,93,0.1)' }}>
          <Tex tex={`(${X_}-n)(${Y_}-n)=n^2`} size={72} />
        </div>
      </H>
      <H t={s(3, 0.5)}>
        <div style={{ position: 'absolute', left: 960, top: 330, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '12px 40px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>solutions = number of divisors of n²</div>
      </H>
      <H t={s(4, 0.0)} out={undefined}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 880, background: C.bg }} />
      </H>
      <H t={s(4, 0.05)}>
        <ResultCard x={110} y={190} n="6" res="9" sub={<Tex tex="6^2=36" size={56} />} t={s(4, 0.1)} big="9" win />
        <ResultCard x={1050} y={190} n="97" res="3" sub={<Tex tex="97^2:\;1,\;97,\;97^2" size={52} />} t={s(4, 0.55)} big="3" />
      </H>
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};

// ---------- sol1-shape ----------
const Shape: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const gx = 120;
  const heads = ['2^0', '2^1', '2^2'];
  const rows = ['3^0', '3^1', '3^2'];
  const vals = [[1, 2, 4], [3, 6, 12], [9, 18, 36]];
  const out = s(3, 0);
  return (
    <>
      <H t={s(0, 0.2)} out={out}>
        <Tx x={gx} y={150} tex={`36={\\color{#0cc281}2^2}\\times{\\color{#7b61ff}3^2}`} size={84} />
      </H>
      {heads.map((h, c) => (
        <H key={h} t={s(1, 0.1 + c * 0.08)} out={out}>
          <Chip x={gx + 160 + c * 160} y={300} w={150} h={90} color={GRN}><Tex tex={h} size={52} /></Chip>
        </H>
      ))}
      {rows.map((r, i) => (
        <H key={r} t={s(1, 0.1 + i * 0.08)} out={out}>
          <Chip x={gx} y={400 + i * 100} w={150} h={90} color={VIO}><Tex tex={r} size={52} /></Chip>
        </H>
      ))}
      {vals.map((row, i) =>
        row.map((v, c) => (
          <H key={`${i}${c}`} t={s(1, 0.3 + (i * 3 + c) * 0.06)} out={out}>
            <Chip x={gx + 160 + c * 160} y={400 + i * 100} w={150} h={90} fill={C.card}>{v}</Chip>
          </H>
        )),
      )}
      <H t={s(1, 0.85)} out={out}>
        <Tx x={900} y={420} tex="3\times3=9" size={80} color={OK} />
      </H>
      <H t={s(2, 0.15)} out={out}>
        <Tx x={900} y={170} tex="(2+1)(2+1)=9" size={64} />
      </H>
      <H t={s(2, 0.5)} out={out}>
        <Tx x={900} y={560} tex="n=p^a\;\Rightarrow\;n^2=p^{2a}" size={60} />
      </H>
      <Tag x={900} y={680} t={s(2, 0.8)} out={out} size={50} color={VIO}>exponents double, so always even</Tag>
      {/* two cards */}
      <H t={s(3, 0.2)}>
        <div style={{ position: 'absolute', left: 130, top: 170, width: 780, height: 620, boxSizing: 'border-box', background: C.card, border: `6px solid ${GRN}`, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          <div style={{ textAlign: 'center', marginTop: 20 }}><Tex tex="3\times3" size={90} /></div>
        </div>
        <div style={{ position: 'absolute', left: 1010, top: 170, width: 780, height: 620, boxSizing: 'border-box', background: C.card, border: `6px solid ${VIO}`, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          <div style={{ textAlign: 'center', marginTop: 20 }}><Tex tex="9" size={90} /></div>
        </div>
      </H>
      <H t={s(4, 0.1)}>
        <Tx x={520} y={350} tex="n^2=p^2q^2" size={68} center />
      </H>
      <H t={s(4, 0.45)}>
        <Tx x={520} y={470} tex="n=p\times q" size={84} center color={GRN} />
      </H>
      <Tag x={520} y={610} t={s(4, 0.7)} size={46} color={C.muted} center>p, q: different primes</Tag>
      <H t={s(4, 0.85)}>
        <Tx x={520} y={690} tex="6=2\times3" size={56} center />
      </H>
      <H t={s(5, 0.1)}>
        <Tx x={1400} y={350} tex="8+1=9" size={68} center />
      </H>
      <H t={s(5, 0.4)}>
        <Tx x={1400} y={470} tex="n^2=p^8" size={72} center />
      </H>
      <H t={s(5, 0.7)}>
        <Tx x={1400} y={600} tex="n=p^4" size={96} center color={VIO} />
      </H>
    </>
  );
};

// ---------- sol1-count ----------
const P2 = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
const P3 = [5, 7, 11, 13, 17, 19, 23, 29, 31];
const P5 = [7, 11, 13, 17, 19];
const P7 = [11, 13];
const COUNT_ROWS: { p: number; lim: string; ps: number[]; bad?: string }[] = [
  { p: 2, lim: '50', ps: P2 },
  { p: 3, lim: '33', ps: P3 },
  { p: 5, lim: '20', ps: P5, bad: '23' },
  { p: 7, lim: '14', ps: P7, bad: '17' },
];
const Count: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const ry = [340, 465, 590, 715];
  const gone = s(6, 0.05);
  return (
    <>
      {[
        ['2^4=16', '✓', OK, 100, s(0, 0.15)],
        ['3^4=81', '✓', OK, 560, s(0, 0.45)],
        ['5^4=625', '✗', RED, 1020, s(0, 0.75)],
      ].map(([tex, mk, col, x, t], i) => (
        <H key={i} t={t as number}>
          <div style={{ position: 'absolute', left: x as number, top: 140, width: 420, height: 90, boxSizing: 'border-box', border: `5px solid ${col}`, background: C.card, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
            <Tex tex={tex as string} size={56} />
            <span style={{ fontSize: 56, fontWeight: 900, color: col as string }}>{mk}</span>
          </div>
        </H>
      ))}
      <Tag x={1500} y={158} t={s(0, 0.9)} size={52} color={OK}>2 numbers</Tag>
      <H t={s(1, 0.1)} out={gone}>
        <Tx x={100} y={255} tex="p\times q\le100,\;p<q" size={56} />
      </H>
      <Tag x={900} y={262} t={s(1, 0.5)} out={gone} size={46} color={C.muted}>3 × 2 = 2 × 3: count it once</Tag>
      {COUNT_ROWS.map((r, ri) => {
        const li = 2 + ri;
        const y = ry[ri];
        return (
          <H key={r.p} t={s(li, 0.03)} out={gone}>
            <div style={{ position: 'absolute', left: 60, top: y - 4, fontSize: 52, fontWeight: 900, color: GRN, lineHeight: 1.05 }}>p = {r.p}</div>
            <div style={{ position: 'absolute', left: 60, top: y + 54, fontSize: 48, fontWeight: 800, color: C.muted }}>q ≤ {r.lim}</div>
          </H>
        );
      })}
      {COUNT_ROWS.map((r, ri) =>
        r.ps.map((q, k) => (
          <Chip key={`${ri}-${q}`} x={330 + k * 98} y={ry[ri]} w={90} h={72} color={VIO} t={s(2 + ri, 0.1 + (0.7 * k) / r.ps.length)} out={gone}>{q}</Chip>
        )),
      )}
      {COUNT_ROWS.map((r, ri) =>
        r.bad ? (
          <Chip key={`bad${ri}`} x={330 + r.ps.length * 98 + 20} y={ry[ri]} w={270} h={72} dashed color={RED} textColor={RED} size={48} t={s(2 + ri, 0.82)} out={gone}>
            {r.p} × {r.bad} ✗
          </Chip>
        ) : null,
      )}
      <Tag x={1000} y={ry[3] + 8} t={s(5, 0.6)} out={gone} size={48} color={RED}>p = 11: 11 × 13 = 143 ✗</Tag>
      {COUNT_ROWS.map((r, ri) => (
        <H key={`c${ri}`} t={s(2 + ri, 0.88)} out={gone}>
          <div style={{ position: 'absolute', left: 330 + r.ps.length * 98 + (r.bad ? 315 : 20), top: ry[ri] - 2, width: 110, height: 76, borderRadius: 38, background: GRN, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{r.ps.length}</div>
        </H>
      ))}
      <H t={s(6, 0.1)}>
        <Tx x={960} y={330} tex="14+9+5+2=30" size={110} center />
      </H>
      <H t={s(7, 0.1)}>
        <Tx x={960} y={480} tex="30+2=\phantom{32}" size={120} center color={OK} />
      </H>
      <H t={s(7, 0.52)}>
        <Tx x={960} y={480} tex="\phantom{30+2=}32" size={120} center color={OK} />
      </H>
      <H t={s(7, 0.4)}>
        <ChoiceRow x={473} y={680} size={60} hi={2} t={s(7, 0.6)} />
      </H>
      <Chime at={s(7, 0.97)} />
    </>
  );
};

// ---------- sol2-share ----------
const Share: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const bx = 210;
  const bw = 1500;
  const by = 250;
  const pc = bw / 5;
  const topOut = s(5, 0);
  return (
    <>
      <H t={s(0, 0.1)} out={topOut}>
        <Tx x={960} y={70} tex="\dfrac16" size={64} center />
        <div style={{ position: 'absolute', left: bx, top: by, width: bw, height: 120, display: 'flex', border: `6px solid ${INK}`, borderRadius: 20, overflow: 'hidden', boxSizing: 'border-box' }}>
          <div style={{ width: '40%', background: GRN, opacity: 0.8 }} />
          <div style={{ width: '60%', background: VIO, opacity: 0.8 }} />
        </div>
      </H>
      <H t={0} out={s(2, 0.05)}>
        <Tag x={bx + 0.2 * bw} y={by + 128} t={0} size={54} color={GRN} center>2</Tag>
        <Tag x={bx + 0.7 * bw} y={by + 128} t={0} size={54} color={VIO} center>3</Tag>
      </H>
      {[1, 2, 3, 4].map((k) => (
        <H key={k} t={s(1, 0.1 + k * 0.1)} out={topOut}>
          <div style={{ position: 'absolute', left: bx + k * pc - 3, top: by, width: 6, height: 120, background: INK }} />
        </H>
      ))}
      <H t={s(1, 0.65)} out={s(2, 0.05)}>
        <Tx x={bx + pc / 2} y={by + 128} tex="\dfrac1{30}" size={54} center />
      </H>
      <H t={s(2, 0.15)} out={s(3, 0)}>
        <Tx x={bx + 0.2 * bw} y={by + 128} tex={`\\dfrac2{30}=\\dfrac1{15}`} size={54} center color={GRN} />
        <Tx x={bx + 0.7 * bw} y={by + 128} tex={`\\dfrac3{30}=\\dfrac1{10}`} size={54} center color={VIO} />
      </H>
      <H t={s(2, 0.55)} out={s(3, 0)}>
        <Tx x={960} y={575} tex="\dfrac1{15}+\dfrac1{10}=\dfrac16\;\checkmark" size={60} center />
        <div style={{ position: 'absolute', left: 960, top: 735, transform: 'translateX(-50%)', background: OK, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>
          (x, y) = (15, 10)
        </div>
      </H>
      <H t={s(3, 0.3)} out={s(4, 0)}>
        <Tx x={960} y={560} tex="4:6=2:3" size={100} center />
      </H>
      <Tag x={960} y={720} t={s(3, 0.7)} out={s(4, 0)} size={52} color={C.muted} center>lowest terms</Tag>
      <H t={s(4, 0.1)}>
        <Tx x={100} y={470} tex={`${X_}=\\dfrac{6\\times5}{2}=15`} size={72} />
      </H>
      <Tag x={100} y={690} t={s(4, 0.6)} size={48} color={OK}>2 divides 6 ✓</Tag>
      <Tag x={100} y={755} t={s(4, 0.75)} size={48} color={RED}>2 can't cancel 5 ✗</Tag>
      <Tag x={1000} y={700} t={s(4, 0.55)} out={s(5, 0.3)} size={48} color={C.muted} w={800}>5 = 2 + 3: if 2 divided 5, it would divide 3 too</Tag>
      <H t={s(5, 0.1)}>
        <Tx x={1000} y={470} tex={`${Y_}=\\dfrac{6\\times5}{3}=10`} size={72} />
      </H>
      <H t={s(5, 0.15)}>
        <Tx x={960} y={100} tex={`${X_}=\\dfrac{n(r+s)}{r},\\;\\;${Y_}=\\dfrac{n(r+s)}{s}`} size={72} center />
      </H>
      <H t={s(5, 0.5)}>
        <div style={{ position: 'absolute', left: 960, top: 320, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>r and s divide n, and share no prime</div>
      </H>
      <Tag x={1000} y={700} t={s(5, 0.85)} size={48} color={C.muted} w={800}>and every such pair works: r cancels into n</Tag>
    </>
  );
};

// ---------- sol2-count ----------
const RATIOS = ['1:1', '2:1', '1:2', '3:1', '1:3', '6:1', '1:6', '2:3', '3:2'];
const Count2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const o1 = s(1, 0);
  const bins = ['first', 'second', 'neither'];
  return (
    <>
      {bins.map((b, c) => (
        <Tag key={b} x={800 + c * 400} y={130} t={s(0, 0.1)} out={o1} size={52} color={[GRN, VIO, C.muted][c]} center>{b}</Tag>
      ))}
      {[2, 3].map((p, r) =>
        [0, 1, 2].map((c) => (
          <Chip key={`${p}${c}`} x={800 + c * 400 - 60} y={220 + r * 120} w={120} h={90} t={s(0, 0.2 + (r * 3 + c) * 0.07)} out={o1} color={[GRN, VIO, C.muted][c]} fill={C.card}>{p}</Chip>
        )),
      )}
      <H t={s(0, 0.25)} out={o1}>
        <Tx x={220} y={225} tex="2" size={80} center />
        <Tx x={220} y={345} tex="3" size={80} center />
        <Tag x={220} y={130} t={0} size={48} color={C.muted} center>primes of 6</Tag>
      </H>
      <H t={s(0, 0.55)} out={o1}>
        <Tx x={200} y={500} tex="3\times3=9" size={96} color={OK} />
      </H>
      {RATIOS.map((r, i) => (
        <Chip key={r} x={110 + i * 190} y={690} w={170} h={80} t={s(0, 0.65 + i * 0.03)} out={o1} color={r === '2:3' ? GRN : C.line}>{r}</Chip>
      ))}
      {/* 16 = 2^4 */}
      <H t={s(1, 0.1)}>
        <Tx x={110} y={140} tex="16=2^4" size={80} />
      </H>
      {[
        ['first', GRN, ['2:1', '4:1', '8:1', '16:1'], 110],
        ['second', VIO, ['1:2', '1:4', '1:8', '1:16'], 790],
        ['neither', C.muted, ['1:1'], 1470],
      ].map(([name, col, items, x], g) => (
        <span key={g as number}>
          <Tag x={x as number} y={290} t={s(1, 0.3 + (g as number) * 0.15)} size={48} color={col as string}>{name as string}</Tag>
          {(items as string[]).map((it, k) => (
            <Chip key={it} x={(x as number) + k * 160} y={370} w={150} h={80} color={col as string} t={s(1, 0.35 + (g as number) * 0.15 + k * 0.05)}>{it}</Chip>
          ))}
        </span>
      ))}
      <H t={s(2, 0.15)}>
        <Tx x={110} y={540} tex="4+4+1=9" size={100} />
      </H>
      <H t={s(2, 0.4)}>
        <Tx x={110} y={680} tex="2e+1\text{ ways: always odd}" size={56} color={VIO} />
      </H>
      <H t={s(2, 0.55)}>
        <Tx x={1000} y={530} tex="9=3\times3\to p\times q" size={56} />
        <Tx x={1000} y={620} tex="9=9\to p^4" size={56} />
      </H>
      <H t={s(2, 0.78)}>
        <Tx x={1000} y={730} tex="30+2=32\;\checkmark" size={80} color={OK} />
      </H>
      <H t={s(3, 0.2)}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 880, background: C.bg }} />
        <Card x={130} y={250} w={780} h={300} size={64} border={GRN}>
          <div style={{ textAlign: 'center', lineHeight: 1.4 }}>Product<br /><span style={{ color: GRN }}>count fast</span></div>
        </Card>
        <Card x={1010} y={250} w={780} h={300} size={64} border={VIO}>
          <div style={{ textAlign: 'center', lineHeight: 1.4 }}>Sharing<br /><span style={{ color: VIO }}>see why</span></div>
        </Card>
      </H>
    </>
  );
};

// ---------- traps ----------
const SQ = ['4', '9', '25', '49'];
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={s(0, 0.1)}>
        <Tx x={800} y={95} tex="30+2=32" size={52} color={OK} />
      </H>
      {/* A */}
      <Card x={110} y={170} w={1700} h={560} border={RED} t={s(0, 0.02)} out={s(1, 0)}>
        <div style={{ fontSize: 56, color: RED, fontWeight: 900 }}>A</div>
      </Card>
      <H t={s(0, 0.25)} out={s(1, 0)}>
        <Tx x={960} y={290} tex="14+9+5+2=30" size={100} center color={RED} />
      </H>
      <H t={s(0, 0.6)} out={s(1, 0)}>
        <Chip x={430} y={500} w={500} h={90} dashed color={RED} textColor={RED}><Tex tex="2^4=16" size={52} /></Chip>
        <Chip x={990} y={500} w={500} h={90} dashed color={RED} textColor={RED}><Tex tex="3^4=81" size={52} /></Chip>
      </H>
      <Tag x={960} y={620} t={s(0, 0.8)} out={s(1, 0)} size={52} color={RED} center>16 and 81 are missing</Tag>
      {/* B */}
      <Card x={110} y={170} w={1700} h={560} border={RED} t={s(1, 0.02)} out={s(2, 0)}>
        <div style={{ fontSize: 56, color: RED, fontWeight: 900 }}>B</div>
      </Card>
      <H t={s(1, 0.25)} out={s(2, 0)}>
        <Tx x={960} y={290} tex="30+1=31" size={100} center color={RED} />
      </H>
      <H t={s(1, 0.55)} out={s(2, 0)}>
        <Chip x={430} y={500} w={500} h={90} color={OK} textColor={OK}><Tex tex="2^4=16\;\checkmark" size={52} /></Chip>
        <Chip x={990} y={500} w={500} h={90} dashed color={RED} textColor={RED}><Tex tex="3^4=81" size={52} /></Chip>
      </H>
      <Tag x={960} y={620} t={s(1, 0.8)} out={s(2, 0)} size={52} color={RED} center>81 is forgotten</Tag>
      {/* D and E share the four squares */}
      <Card x={110} y={170} w={1700} h={640} border={RED} t={s(2, 0.02)}>
        <div style={{ fontSize: 56, color: RED, fontWeight: 900 }}>{/* label set below */}</div>
      </Card>
      <Tag x={140} y={185} t={s(2, 0.05)} out={s(4, 0)} size={56} color={RED}>D</Tag>
      <Tag x={140} y={185} t={s(4, 0.05)} size={56} color={RED}>E</Tag>
      <H t={s(2, 0.25)} out={s(3, 0)}>
        <Tx x={960} y={290} tex="30+4=34" size={100} center color={RED} />
      </H>
      <H t={s(4, 0.25)}>
        <Tx x={960} y={290} tex="32+4=36" size={100} center color={RED} />
      </H>
      <H t={s(3, 0.1)} out={s(4, 0)}>
        <Tx x={960} y={250} tex="n=4:\;n^2=16=2^4" size={64} center />
      </H>
      <H t={s(3, 0.3)} out={s(4, 0)}>
        <Tx x={960} y={350} tex="4+1=5" size={80} center color={RED} />
      </H>
      {[1, 2, 4, 8, 16].map((d, k) => (
        <Chip key={d} x={580 + k * 150} y={480} w={130} h={80} color={C.line} t={s(3, 0.4 + k * 0.05)} out={s(4, 0)}>{d}</Chip>
      ))}
      {SQ.map((q, k) => (
        <Chip key={q} x={660 + k * 150} y={640} w={130} h={80} color={RED} fill="rgba(239,67,67,0.08)" t={s(2, 0.55 + k * 0.08)}>{q}</Chip>
      ))}
      {SQ.map((q, k) => (
        <Strike key={`s${q}`} x={668 + k * 150} y={676} w={114} t={k < 4 ? s(3, 0.8 + k * 0.03) : 0} />
      ))}
      <Tag x={960} y={740} t={s(2, 0.8)} out={s(3, 0)} size={44} color={RED} center>squares of primes</Tag>
    </>
  );
};

// ---------- variant-sol ----------
const VSol: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const countBadge = (x: number, y: number, v: string, t: number) => (
    <H t={t}>
      <div style={{ position: 'absolute', left: x, top: y, width: 90, height: 72, borderRadius: 36, background: GRN, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
    </H>
  );
  return (
    <>
      <H t={s(0, 0.1)}>
        <Tx x={100} y={150} tex="15\;\Rightarrow\;n^2=p^{14}\;\Rightarrow\;n=p^7" size={52} />
      </H>
      <H t={s(0, 0.6)}>
        <Tx x={100} y={235} tex="2^7=128>60\;\times" size={56} color={RED} />
      </H>
      <H t={s(1, 0.1)}>
        <Tx x={1000} y={150} tex="15=5\times3" size={52} />
      </H>
      <H t={s(1, 0.4)}>
        <Tx x={1000} y={235} tex="n^2=p^4q^2" size={56} />
      </H>
      <H t={s(1, 0.7)}>
        <Tx x={1000} y={320} tex="n=p^2q" size={64} color={GRN} />
      </H>
      <H t={s(2, 0.1)}>
        <Tx x={100} y={410} tex="4\times" size={64} />
      </H>
      {[12, 20, 28, 44, 52].map((v, k) => (
        <Chip key={v} x={260 + k * 120} y={410} w={110} h={72} color={OK} t={s(2, 0.15 + k * 0.05)}>{v}</Chip>
      ))}
      {countBadge(880, 410, '5', s(2, 0.45))}
      <Tag x={1010} y={420} t={s(2, 0.5)} size={48} color={RED}>4 × 17 = 68 ✗</Tag>
      <H t={s(2, 0.6)}>
        <Tx x={100} y={510} tex="9\times" size={64} />
      </H>
      {[18, 45].map((v, k) => (
        <Chip key={v} x={260 + k * 120} y={510} w={110} h={72} color={OK} t={s(2, 0.65 + k * 0.05)}>{v}</Chip>
      ))}
      {countBadge(520, 510, '2', s(2, 0.8))}
      <Tag x={650} y={520} t={s(2, 0.85)} size={48} color={RED}>9 × 7 = 63 ✗</Tag>
      <H t={s(3, 0.1)}>
        <Tx x={100} y={610} tex="25\times" size={64} />
        <Chip x={260} y={610} w={110} h={72} color={OK}>50</Chip>
        <div style={{ position: 'absolute', left: 400, top: 610, width: 90, height: 72, borderRadius: 36, background: GRN, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1</div>
      </H>
      <Tag x={530} y={620} t={s(3, 0.2)} size={48} color={RED}>25 × 3 = 75 ✗, 49 × 2 = 98 ✗</Tag>
      <H t={s(3, 0.6)}>
        <Tx x={960} y={720} tex="5+2+1=\phantom{8}" size={96} center color={OK} />
      </H>
      <H t={s(3, 0.95)}>
        <Tx x={960} y={720} tex="\phantom{5+2+1=}8" size={96} center color={OK} />
      </H>
      <Chime at={s(3, 0.97)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={s(0, 0.05)} out={s(0, 0.5)}>
        <Tx x={960} y={300} tex={EQ('n')} size={104} center />
      </H>
      <H t={s(0, 0.5)}>
        <Tx x={960} y={300} tex={`(${X_}-n)(${Y_}-n)=n^2`} size={104} center />
      </H>
      <Card x={130} y={560} w={780} h={190} size={60} border={GRN} t={s(1, 0.2)}>
        <div style={{ textAlign: 'center' }}><Tex tex="n=p\times q" size={80} color={GRN} /></div>
      </Card>
      <Card x={1010} y={560} w={780} h={190} size={60} border={VIO} t={s(1, 0.35)}>
        <div style={{ textAlign: 'center' }}><Tex tex="n=p^4" size={80} color={VIO} /></div>
      </Card>
      <Tag x={960} y={790} t={s(1, 0.6)} size={52} color={C.muted} center>n² has 9 divisors, each way</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-clear': Clear,
  'sol1-nine': Nine,
  'sol1-shape': Shape,
  'sol1-count': Count,
  'sol2-share': Share,
  'sol2-count': Count2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two equation cards, 6 vs 97. No counts.
const TCard: React.FC<{ n: string; col: string }> = ({ n, col }) => (
  <div style={{ background: C.card, border: `10px solid ${col}`, borderRadius: 36, padding: '22px 30px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
    <Tex tex={EQ(n)} size={74} />
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="h">6 or <span style={{ color: VIO }}>97</span>?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
      <TCard n="6" col={GRN} />
      <div style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>VS</div>
      <TCard n="{97}" col={VIO} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void rng;
