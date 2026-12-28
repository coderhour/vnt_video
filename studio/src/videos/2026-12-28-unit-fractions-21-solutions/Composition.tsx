import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-unit-fractions-21-solutions';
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
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean; bad?: boolean }> = ({ x, y, tex, size = 64, color = INK, center, bad }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
    {bad && <span style={{ marginLeft: 16, fontSize: size, fontWeight: 900, color: RED }}>✗</span>}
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


type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (words.json); throws when it is not there. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const CHOICES = [3, 4, 5, 6, 8];
const CHOICE_WORDS = ['three', 'four', 'five', 'six', 'eight'];
/** Choice chips; `pulses[i]` = frame each chip pulses; `hi` lights one green from frame `t`. */
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: (i: number) => number; hi?: number; t?: number }> = ({ x, y, size = 50, pulses, hi, t = 0 }) => {
  const f = useCurrentFrame();
  const hl = hi !== undefined ? ease(f, t, 12) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.4 }}>
      {CHOICES.map((c, i) => {
        const on = hi === i ? hl : 0;
        const sc = pulses ? 1 + 0.12 * pulse(f, pulses(i), 18) : 1;
        return (
          <div key={i} style={{ transform: `scale(${sc})`, background: on > 0 ? `rgba(33,196,93,${0.2 + 0.5 * on})` : C.card, border: on > 0 ? `4px solid ${OK}` : '4px solid transparent', borderRadius: size * 0.4, padding: `${size * 0.2}px ${size * 0.45}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro: the big equation, then a smaller n ----------
const EqCard: React.FC<{ x: number; y: number; n: string; label: string; sc?: number; border?: string; q?: number }> = ({ x, y, n, label, sc = 1, border = C.line, q }) => {
  const f = useCurrentFrame();
  const qs = q === undefined ? 0 : pop(f, q);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 760, height: 390, boxSizing: 'border-box', background: C.card, border: `6px solid ${border}`, borderRadius: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${sc})`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={{ fontSize: 60, fontWeight: 900, color: C.muted, marginBottom: 14 }}>{label}</div>
      <Tex tex={EQ(n)} size={84} />
      {qs > 0 && <div style={{ position: 'absolute', right: 26, top: 6, fontSize: 96, fontWeight: 900, color: VIO, transform: `scale(${qs})` }}>?</div>}
    </div>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const big = wf(scene, 0, 'equation');
  return (
    <>
      <EqCard x={110} y={180} n="1024" label="n = 1024" sc={1 + 0.06 * pulse(f, big, 20)} />
      <H t={wf(scene, 0, 'can')}>
        <EqCard x={1050} y={180} n={`{\\color{#7b61ff}?}`} label="smaller n?" q={wf(scene, 0, 'match')} />
      </H>
      <H t={wf(scene, 0, 'twenty one')}>
        <div style={{ position: 'absolute', left: 960, top: 620, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '12px 44px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>exactly 21 solutions</div>
      </H>
      <div style={{ position: 'absolute', left: 960, top: 755, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>x and y are positive integers</div>
    </>
  );
};

// ---------- question card (question scene, pause card) ----------
const QCard: React.FC<{ x: number; y: number; w: number; m0?: number; m1?: number; m2?: number }> = ({ x, y, w, m0 = -100, m1 = -100, m2 = -100 }) => {
  const f = useCurrentFrame();
  const g = ease(f, m0, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 46, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      For how many positive integers <Mark on={m2}><Tex tex="n\le100" size={56} /></Mark> does the equation{' '}
      <span style={{ background: `rgba(12,194,129,${0.18 * g})`, borderRadius: 14, padding: '0 10px', whiteSpace: 'nowrap', display: 'inline-block' }}>
        <Tex tex="\dfrac{1}{x}+\dfrac{1}{y}=\dfrac{1}{n}" size={60} />
      </span>{' '}
      have exactly <Mark on={m2}><Tex tex="21" size={56} /></Mark>{' '}
      <Mark on={m1}>
        ordered pairs of positive integer solutions <Tex tex="(x,\,y)" size={56} />
      </Mark>
      ?
    </div>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={110} y={135} w={1700} m0={s(0, 0.5)} m1={wf(scene, 1, 'order')} m2={wf(scene, 2, 'hundred')} />
      <ChoiceRow x={538} y={640} size={64} pulses={(i) => wf(scene, 3, CHOICE_WORDS[i])} />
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
      <Tag x={1300} y={415} t={s(1, 0.1)} size={64} color={OK}>3 solutions</Tag>
      <H t={wf(scene, 1, 'twenty one')}>
        <div style={{ position: 'absolute', left: 110, top: 735, background: VIO, color: '#fff', borderRadius: 999, padding: '14px 40px', fontSize: 56, fontWeight: 900 }}>
          goal: exactly 21 solutions, n ≤ 100
        </div>
      </H>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={50} y={140} w={1340} />
    <ChoiceRow x={50} y={730} size={50} />
    <Countdown scene={scene} seconds={5} x={1645} y={500} tick={TICK} />
  </>
);
const VCard: React.FC<{ x: number; y: number; w: number; m?: number }> = ({ x, y, w, m = -100 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 46, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    Same equation <Tex tex="\dfrac{1}{x}+\dfrac{1}{y}=\dfrac{1}{n}" size={60} />. For how many integers <Tex tex="n\le100" size={56} /> does it have exactly <Mark on={m}><Tex tex="27" size={56} /></Mark> ordered pairs of positive integer solutions?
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
const Variant: SceneComponent = ({ scene }) => <VCard x={160} y={170} w={1600} m={wf(scene, 1, 'twenty seven')} />;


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

// ---------- sol1-divisors ----------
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
const Pill: React.FC<{ x: number; y: number; t: number; out?: number; bg: string; children: React.ReactNode }> = ({ x, y, t, out, bg, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, background: bg, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
const Divisors: SceneComponent = ({ scene }) => {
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
        const t = i === 0 ? s(1, 0.7) : s(2, 0.05 + (i - 1) * 0.06);
        return (
          <H key={i} t={t} out={s(3, 0.2)}>
            <Chip x={cx[i % 3]} y={395 + Math.floor(i / 3) * 115} w={560} h={100} size={52} color={i === 0 ? OK : C.line}>
              <Tex tex={`${r[0]}\\!\\times\\!${r[1]}\\to(${r[2]},\\,${r[3]})`} size={52} />
            </Chip>
          </H>
        );
      })}
      <Pill x={110} y={745} t={wf(scene, 2, 'nine', 0, 0, 1)} out={s(3, 0.2)} bg={C.muted}>9 solutions</Pill>
      <H t={wf(scene, 2, 'twenty one')} out={s(3, 0.2)}>
        <div style={{ position: 'absolute', left: 560, top: 745, background: VIO, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>need 21</div>
      </H>
      <H t={wf(scene, 2, 'is out', 1)} out={s(3, 0.2)}>
        <div style={{ position: 'absolute', left: 890, top: 745, background: RED, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>n = 6 ✗</div>
      </H>
      <H t={s(3, 0.2)}>
        <div style={{ position: 'absolute', left: 960, top: 130, transform: 'translateX(-50%)', border: `6px solid ${OK}`, borderRadius: 24, padding: '8px 40px', background: 'rgba(33,196,93,0.1)' }}>
          <Tex tex={`(${X_}-n)(${Y_}-n)=n^2`} size={72} />
        </div>
      </H>
      <H t={wf(scene, 3, 'divisors')}>
        <div style={{ position: 'absolute', left: 960, top: 330, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '12px 40px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>solutions = number of divisors of n²</div>
      </H>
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
  const card = (left: number, col: string, title: string, t: number) => (
    <H t={t}>
      <div style={{ position: 'absolute', left, top: 170, width: 780, height: 600, boxSizing: 'border-box', background: C.card, border: `6px solid ${col}`, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        <div style={{ textAlign: 'center', marginTop: 16 }}><Tex tex={title} size={90} /></div>
      </div>
    </H>
  );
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
      <H t={wf(scene, 1, 'nine')} out={out}>
        <Tx x={900} y={420} tex="3\times3=9" size={80} color={OK} />
      </H>
      <H t={s(2, 0.15)} out={out}>
        <Tx x={900} y={170} tex="(2+1)(2+1)=9" size={64} />
      </H>
      <H t={s(2, 0.5)} out={out}>
        <Tx x={900} y={560} tex="n=p^a\;\Rightarrow\;n^2=p^{2a}" size={60} />
      </H>
      <Tag x={900} y={680} t={wf(scene, 2, 'even')} out={out} size={50} color={VIO}>exponents double, so always even</Tag>
      {/* two cards: 21 alone (left), 7 x 3 (right) */}
      {card(130, GRN, '21', s(3, 0.2))}
      {card(1010, VIO, '7\\times3', s(3, 0.2))}
      <Tag x={130} y={782} t={s(3, 0.2)} size={48} color={C.muted}>solutions = number of divisors of n²</Tag>
      <H t={wf(scene, 4, 'twenty', 0, 0, 1)}>
        <Tx x={520} y={320} tex="20+1=21" size={64} center />
      </H>
      <H t={wf(scene, 4, 'prime')}>
        <Tx x={520} y={410} tex="n^2=p^{20}\;\Rightarrow\;n=p^{10}" size={56} center />
      </H>
      <H t={wf(scene, 4, 'thousand')}>
        <Tx x={520} y={510} tex="2^{10}=1024>100" bad size={60} center color={RED} />
        <div style={{ position: 'absolute', left: 520, top: 612, transform: 'translateX(-50%)' }}>
          <Tex tex={EQ('{1024}')} size={56} />
        </div>
      </H>
      <H t={wf(scene, 5, 'six')}>
        <Tx x={1400} y={320} tex="(6+1)(2+1)=21" size={60} center />
      </H>
      <H t={wf(scene, 5, 'two', 0, 0, 1)}>
        <Tx x={1400} y={410} tex="n^2=p^6q^2" size={64} center />
      </H>
      <H t={wf(scene, 5, 'cubed')}>
        <Tx x={1400} y={510} tex="n=p^3\times q" size={84} center color={GRN} />
      </H>
      <Tag x={1400} y={630} t={wf(scene, 5, 'different')} size={48} color={C.muted} center>p, q: different primes</Tag>
    </>
  );
};

// ---------- sol1-count ----------
/** One check line: the equation, then its tick (green) or cross (red). */
const Eq: React.FC<{ x: number; y: number; t: number; out: number; tex: string; ok?: boolean }> = ({ x, y, t, out, tex, ok }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={56} color={ok ? INK : RED} />
      <span style={{ fontSize: 56, fontWeight: 900, color: ok ? OK : RED }}>{ok ? '✓' : '✗'}</span>
    </div>
  </H>
);
const Count: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const gone = s(5, 0);
  const col = (k: number) => 180 + k * 350;
  const Q2 = [
    [3, 24, 'three', 'twenty four'],
    [5, 40, 'five', 'forty'],
    [7, 56, 'seven', 'fifty six'],
    [11, 88, 'eleven', 'eighty eight'],
  ] as const;
  const eqRow = (y: number, p: number, cube: number, i: number, lim: string) => (
    <>
      <H t={wf(scene, i, 'p')} out={gone}>
        <div style={{ position: 'absolute', left: 60, top: y + 6, fontSize: 52, fontWeight: 900, color: GRN, lineHeight: 1.05 }}>p = {p}</div>
      </H>
      <H t={wf(scene, i, i === 0 ? 'eight' : 'twenty seven', 0, 0, i === 0 ? 1 : 0)} out={gone}>
        <Tx x={330} y={y} tex={`${cube}\\times q\\le100`} size={60} />
      </H>
      <H t={wf(scene, i, lim, i === 0 ? 0 : 1)} out={gone}>
        <Tag x={60} y={y + 64} t={0} size={48} color={VIO}>q ≤ {p === 2 ? 12 : 3}</Tag>
      </H>
    </>
  );
  return (
    <>
      <H t={0} out={gone}>
        <Tx x={560} y={100} tex="p^3\times q\le100" size={64} />
        <Tag x={1080} y={112} t={0} size={48} color={C.muted}>p, q: different primes</Tag>
      </H>
      {/* p = 2 */}
      {eqRow(200, 2, 8, 0, 'twelve')}
      <Eq x={820} y={200} t={wf(scene, 0, 'so q')} out={gone} tex="8\times12=96" ok />
      <Eq x={1260} y={200} t={wf(scene, 0, 'so q', 0, 12)} out={gone} tex="8\times13=104" />
      <Chip x={1490} y={285} w={90} h={72} dashed color={C.muted} textColor={C.muted} t={wf(scene, 1, 'three', 0, -4)} out={gone}>2</Chip>
      <Tag x={1590} y={290} t={wf(scene, 1, 'three', 0, -4)} out={gone} size={48} color={C.muted}>same as p</Tag>
      {Q2.map(([q, v, w, wv], k) => (
        <span key={q}>
          <Chip x={col(k) + 98} y={285} w={90} h={72} color={VIO} t={wf(scene, 1, w)} out={gone}>{q}</Chip>
          <H t={wf(scene, 1, wv)} out={gone}>
            <Tx x={col(k)} y={370} tex={`8\\times${q}=${v}`} size={52} color={OK} />
          </H>
        </span>
      ))}
      {/* p = 3 */}
      {eqRow(470, 3, 27, 2, 'most three')}
      <Eq x={820} y={470} t={wf(scene, 2, 'most three', 1)} out={gone} tex="27\times3=81" ok />
      <Eq x={1260} y={470} t={wf(scene, 2, 'most three', 1)} out={gone} tex="27\times4=108" />
      <Chip x={330} y={555} w={90} h={72} dashed color={C.muted} textColor={C.muted} t={wf(scene, 2, 'again')} out={gone}>3</Chip>
      <Tag x={440} y={560} t={wf(scene, 2, 'again')} out={gone} size={48} color={C.muted}>same as p</Tag>
      <Chip x={874} y={555} w={90} h={72} color={VIO} t={wf(scene, 3, 'two')} out={gone}>2</Chip>
      <H t={wf(scene, 3, 'fifty four')} out={gone}>
        <Tx x={760} y={640} tex="27\times2=54" size={52} color={OK} />
      </H>
      {/* p = 5 */}
      <H t={wf(scene, 4, 'five')} out={gone}>
        <Tag x={60} y={745} t={0} size={52} color={GRN}>p = 5</Tag>
        <Tx x={330} y={740} tex="5^3=125>100" bad size={60} color={RED} />
      </H>
      {/* total */}
      <H t={wf(scene, 5, 'four')} >
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 880, background: C.bg }} />
      </H>
      <H t={wf(scene, 5, 'four')}>
        <Tag x={460} y={125} t={0} size={52} color={C.muted}>p = 2</Tag>
        {[24, 40, 56, 88].map((v, k) => (
          <Chip key={v} x={460 + k * 170} y={190} w={150} h={80} color={OK} size={52}>{v}</Chip>
        ))}
        <Tag x={1310} y={125} t={0} size={52} color={C.muted}>p = 3</Tag>
        <Chip x={1310} y={190} w={150} h={80} color={OK} size={52}>54</Chip>
      </H>
      <H t={wf(scene, 5, 'four')}>
        <Tx x={960} y={330} tex="4+1=\phantom{5}" size={120} center color={OK} />
      </H>
      <H t={wf(scene, 5, 'five')}>
        <Tx x={960} y={330} tex="\phantom{4+1=}5" size={120} center color={OK} />
      </H>
      <H t={wf(scene, 5, 'choice')}>
        <ChoiceRow x={538} y={560} size={64} hi={2} t={wf(scene, 5, 'c')} />
      </H>
      <Chime at={lineEnd(scene, 5)} />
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
      <Tag x={100} y={755} t={s(4, 0.75)} size={48} color={C.muted}>2 can't cancel with 5</Tag>
      <Tag x={1000} y={700} t={s(4, 0.55)} out={s(5, 0.3)} size={48} color={C.muted} w={800}>5 = 2 + 3: if 2 divided 5, it would divide 3 too</Tag>
      <H t={s(5, 0.1)}>
        <Tx x={1000} y={470} tex={`${Y_}=\\dfrac{6\\times5}{3}=10`} size={72} />
      </H>
      <H t={s(5, 0.15)}>
        <Tx x={960} y={118} tex={`${X_}=\\dfrac{n(r+s)}{r},\\;\\;${Y_}=\\dfrac{n(r+s)}{s}`} size={72} center />
      </H>
      <H t={s(5, 0.5)}>
        <div style={{ position: 'absolute', left: 960, top: 335, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>ratio r : s, both divide n, no shared prime</div>
      </H>
      <Tag x={1000} y={700} t={s(5, 0.85)} size={48} color={C.muted} w={800}>and every such pair works: r and s cancel into n</Tag>
    </>
  );
};

// ---------- sol2-count ----------
const RATIOS = ['1:1', '2:1', '1:2', '3:1', '1:3', '6:1', '1:6', '2:3', '3:2'];
const FIVE = [24, 40, 54, 56, 88];
const Count2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const o1 = s(1, 0);
  const o2 = s(3, 0);
  const o3 = s(4, 0);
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
      <H t={wf(scene, 0, 'three', 0, 0, 0)} out={o1}>
        <Tx x={200} y={500} tex="3\times3=9" size={96} color={OK} />
      </H>
      {RATIOS.map((r, i) => (
        <Chip key={r} x={110 + i * 190} y={690} w={170} h={80} t={wf(scene, 0, 'nine') + i * 3} out={o1} color={r === '2:3' ? GRN : C.line}>{r}</Chip>
      ))}
      {/* 24 = 2^3 x 3 */}
      <H t={wf(scene, 1, 'twenty four')} out={o2}>
        <Tx x={110} y={140} tex="24=2^3\times3" size={80} />
      </H>
      {[
        ['first', GRN, ['2:1', '4:1', '8:1'], 110],
        ['second', VIO, ['1:2', '1:4', '1:8'], 790],
        ['neither', C.muted, ['1:1'], 1470],
      ].map(([name, col, items, x], g) => (
        <span key={g as number}>
          <Tag x={x as number} y={290} t={s(1, 0.3 + (g as number) * 0.15)} out={o2} size={48} color={col as string}>{name as string}</Tag>
          {(items as string[]).map((it, k) => (
            <Chip key={it} x={(x as number) + k * 160} y={370} w={150} h={80} color={col as string} t={s(1, 0.35 + (g as number) * 0.15 + k * 0.05)} out={o2}>{it}</Chip>
          ))}
        </span>
      ))}
      <H t={wf(scene, 2, 'three plus')} out={o2}>
        <Tx x={110} y={540} tex="3+3+1=7" size={100} />
      </H>
      <H t={wf(scene, 2, 'prime')} out={o2}>
        <Tx x={110} y={680} tex="\text{prime }3:\;3\text{ ways}" size={56} color={VIO} />
      </H>
      <H t={wf(scene, 2, 'seven times', 0, 0, 0)} out={o2}>
        <Tx x={1000} y={560} tex="7\times3=\phantom{21}" size={90} color={OK} />
      </H>
      <H t={wf(scene, 2, 'twenty one')} out={o2}>
        <Tx x={1000} y={560} tex="\phantom{7\times3=}21" size={90} color={OK} />
      </H>
      {/* same two shapes, same five numbers */}
      <H t={wf(scene, 3, 'two shapes')} out={o3}>
        <Tx x={960} y={130} tex="7\times3\;\to\;p^3\times q" size={72} center />
      </H>
      <H t={wf(scene, 3, 'two shapes')} out={o3}>
        <Tx x={960} y={250} tex="21\;\to\;p^{10}\;\text{(too big)}" size={64} center color={RED} />
      </H>
      {FIVE.map((v, k) => (
        <Chip key={v} x={525 + k * 180} y={420} w={150} h={80} color={OK} size={52} t={wf(scene, 3, 'same five') + k * 5} out={o3}>{v}</Chip>
      ))}
      <Tag x={960} y={540} t={wf(scene, 3, 'five numbers')} out={o3} size={64} color={OK} center>5 numbers ✓</Tag>
      <H t={s(4, 0.2)}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 880, background: C.bg }} />
        <Card x={130} y={250} w={780} h={236} size={64} border={GRN}>
          <div style={{ textAlign: 'center', lineHeight: 1.4 }}>Product<br /><span style={{ color: GRN }}>count fast</span></div>
        </Card>
        <Card x={1010} y={250} w={780} h={236} size={64} border={VIO}>
          <div style={{ textAlign: 'center', lineHeight: 1.4 }}>Sharing<br /><span style={{ color: VIO }}>see why</span></div>
        </Card>
      </H>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {FIVE.map((v, k) => (
        <Chip key={v} x={620 + k * 130} y={95} w={110} h={64} size={48} color={OK} t={s(0, 0.05)}>{v}</Chip>
      ))}
      {/* A */}
      <Card x={110} y={190} w={1700} h={560} border={RED} t={s(0, 0.02)} out={s(1, 0)}>
        <div style={{ fontSize: 56, color: RED, fontWeight: 900 }}>A</div>
      </Card>
      {[24, 40, 56].map((v, k) => (
        <Chip key={v} x={545 + k * 170} y={320} w={150} h={80} color={OK} size={52} t={wf(scene, 0, ['twenty four', 'forty', 'fifty six'][k]) } out={s(1, 0)}>{v}</Chip>
      ))}
      {[54, 88].map((v, k) => (
        <Chip key={v} x={1055 + k * 170} y={320} w={150} h={80} dashed color={RED} textColor={RED} size={52} t={wf(scene, 0, 'misses')} out={s(1, 0)}>{v}</Chip>
      ))}
      <Tag x={1215} y={420} t={wf(scene, 0, 'misses')} out={s(1, 0)} size={52} color={RED} center>missing</Tag>
      <Tag x={960} y={560} t={wf(scene, 0, 'three')} out={s(1, 0)} size={64} color={RED} center>only 3 numbers ✗</Tag>
      {/* B */}
      <Card x={110} y={190} w={1700} h={560} border={RED} t={s(1, 0.02)} out={s(2, 0)}>
        <div style={{ fontSize: 56, color: RED, fontWeight: 900 }}>B</div>
      </Card>
      {[3, 5, 7, 11].map((q, k) => (
        <Chip key={q} x={510 + k * 230} y={320} w={210} h={80} color={OK} size={52} t={wf(scene, 1, 'eight') + k * 6} out={s(2, 0)}>
          <Tex tex={`8\\times${q}`} size={52} />
        </Chip>
      ))}
      <Chip x={850} y={450} w={220} h={80} dashed color={RED} textColor={RED} size={52} t={wf(scene, 1, 'forgets')} out={s(2, 0)}>54</Chip>
      <Tag x={960} y={590} t={wf(scene, 1, 'forgets')} out={s(2, 0)} size={52} color={RED} center>54 is forgotten</Tag>
      {/* D and E share one card */}
      <Card x={110} y={190} w={1700} h={640} border={RED} t={s(2, 0.02)}>{null}</Card>
      <Tag x={140} y={205} t={s(2, 0.05)} out={s(4, 0)} size={56} color={RED}>D</Tag>
      <Tag x={140} y={205} t={s(4, 0.05)} size={56} color={RED}>E</Tag>
      <H t={wf(scene, 2, 'six')} out={s(3, 0)}>
        <Tx x={960} y={290} tex="5+1=6" size={100} center color={RED} />
      </H>
      <H t={wf(scene, 2, 'seventy two')} out={s(3, 0)}>
        <Chip x={770} y={440} w={380} h={90} dashed color={RED} textColor={RED} size={52}><Tex tex="q=9\;\to\;72" size={52} /></Chip>
      </H>
      <Tag x={960} y={590} t={wf(scene, 2, 'nine', 0, 0, 1)} out={s(3, 0)} size={52} color={RED} center>9 = 3 × 3 isn't prime</Tag>
      <H t={0} out={s(3, 0)}>
        <Strike x={790} y={481} w={340} t={wf(scene, 2, "isn't")} />
      </H>
      <H t={s(3, 0.1)} out={s(4, 0)}>
        <Tx x={960} y={270} tex="72=2^3\times3^2" size={72} center />
      </H>
      <H t={s(3, 0.3)} out={s(4, 0)}>
        <Tx x={960} y={380} tex="72^2=2^6\times3^4" size={72} center />
      </H>
      <H t={wf(scene, 3, 'seven times')} out={s(4, 0)}>
        <Tx x={960} y={510} tex="7\times5=35\ne21" size={90} center color={RED} />
      </H>
      <H t={wf(scene, 4, 'eight')} >
        <Tx x={960} y={270} tex="5+3=8" size={100} center color={RED} />
      </H>
      {[72, 8, 27].map((v, k) => (
        <Chip key={v} x={510 + k * 400} y={420} w={150} h={80} color={RED} fill="rgba(239,67,67,0.08)" size={52} t={wf(scene, 4, ['seventy two', 'eight', 'twenty seven'][k], 0, 0, k === 1 ? 1 : 0)}>{v}</Chip>
      ))}
      {[
        ['72^2\\to35', 0],
        ['8^2=2^6\\to7', 1],
        ['27^2=3^6\\to7', 2],
      ].map(([tex, k]) => (
        <H key={k as number} t={wf(scene, 4, 'cubed') + (k as number) * 8}>
          <Tx x={585 + (k as number) * 400} y={540} tex={tex as string} size={52} center />
        </H>
      ))}
      <Tag x={960} y={660} t={wf(scene, 4, 'gives')} size={52} color={RED} center>solutions: 35, 7 and 7, not 21</Tag>
      {[0, 1, 2].map((k) => (
        <Strike key={k} x={518 + k * 400} y={458} w={134} t={wf(scene, 4, 'gives') + k * 6} />
      ))}
    </>
  );
};

// ---------- variant-sol ----------
const VSol: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const countBadge = (x: number, y: number, v: string, t: number) => (
    <H t={t}>
      <div style={{ position: 'absolute', left: x, top: y, width: 290, height: 72, borderRadius: 36, background: GRN, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>{v} numbers</div>
    </H>
  );
  return (
    <>
      <H t={s(0, 0.1)}>
        <Tx x={100} y={150} tex="27\;\Rightarrow\;n^2=p^{26}\;\Rightarrow\;n=p^{13}" size={56} />
      </H>
      <H t={wf(scene, 0, 'far')}>
        <Tx x={100} y={235} tex="2^{13}=8192>100" bad size={56} color={RED} />
      </H>
      <H t={s(1, 0.1)}>
        <Tx x={1000} y={150} tex="27=9\times3" size={56} />
      </H>
      <H t={s(1, 0.4)}>
        <Tx x={1000} y={235} tex="n^2=p^8q^2" size={56} />
      </H>
      <H t={wf(scene, 1, 'fourth')}>
        <Tx x={1000} y={320} tex="n=p^4q" size={64} color={GRN} />
      </H>
      {[[3, 48], [5, 80]].map(([q, v], k) => (
        <H key={v} t={wf(scene, 2, ['forty eight', 'eighty'][k])}>
          <Tx x={100 + k * 385} y={410} tex={`16\\times${q}=${v}`} size={56} color={OK} />
        </H>
      ))}
      {countBadge(865, 410, '2', wf(scene, 2, 'eighty'))}
      <Tag x={1185} y={418} t={wf(scene, 2, 'eighty', 0, 12)} size={48} color={RED}>16 × 7 = 112 ✗</Tag>
      <Tag x={100} y={505} t={wf(scene, 2, 'one', 0, 0, 0)} size={48} color={RED}>81 × 2 = 162 ✗</Tag>
      <H t={wf(scene, 3, 'three', 0, 0, 0)}>
        <Tx x={100} y={600} tex="27=3\times3\times3\;\Rightarrow\;n=p\times q\times r" size={56} />
      </H>
      {[30, 42, 66, 70, 78].map((v, k) => (
        <Chip key={v} x={100 + k * 125} y={690} w={110} h={72} color={OK} t={wf(scene, 3, ['thirty', 'forty two', 'sixty six', 'seventy', 'seventy eight'][k], 0, 0, 0)}>{v}</Chip>
      ))}
      {countBadge(740, 690, '5', wf(scene, 3, 'seventy eight'))}
      <Tag x={100} y={775} t={wf(scene, 3, 'seventy eight', 0, 20)} size={48} color={RED}>next: 102 ✗ 110 ✗ 105 ✗</Tag>
      <H t={wf(scene, 4, 'two')}>
        <Tx x={1450} y={640} tex="2+5=\phantom{7}" size={120} center color={OK} />
      </H>
      <H t={wf(scene, 4, 'seven')}>
        <Tx x={1450} y={640} tex="\phantom{2+5=}7" size={120} center color={OK} />
      </H>
      <Chime at={lineEnd(scene, 4)} />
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
      <H t={s(0, 0.5)} out={s(2, 0)}>
        <Tx x={960} y={300} tex={`(${X_}-n)(${Y_}-n)=n^2`} size={104} center />
      </H>
      <Card x={480} y={520} w={960} h={190} size={60} border={GRN} t={s(1, 0.2)} out={s(2, 0)}>
        <div style={{ textAlign: 'center' }}><Tex tex="n=p^3\times q" size={90} color={GRN} /></div>
      </Card>
      <Tag x={960} y={750} t={s(1, 0.6)} out={s(2, 0)} size={52} color={C.muted} center>7 × 3 = 21 divisors of n²</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-clear': Clear,
  'sol1-divisors': Divisors,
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

// YouTube thumbnail (`<slug>-thumb`): the 1024 equation next to an unknown n. No counts, no answer.
const TCard: React.FC<{ n: string; col: string }> = ({ n, col }) => (
  <div style={{ background: C.card, border: `10px solid ${col}`, borderRadius: 36, padding: '22px 30px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
    <Tex tex={EQ(n)} size={74} />
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Who', 'Matches', <span key="h" style={{ color: RED }}>1024?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
      <TCard n="{1024}" col={GRN} />
      <div style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>VS</div>
      <TCard n="{\color{#7b61ff}?}" col={VIO} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void rng;
