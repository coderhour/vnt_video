import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-three-fractions-one-twelfth';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const POS = C.primary; // positive = green
const NEG = C.violet; // negative = purple
const RED = C.red; // zero / thrown out
const AMB = C.amber;
const INK = C.ink;
const X_ = '{\\color{#3c83f6}x}';
const EQ = `\\dfrac1${X_}+\\dfrac1y+\\dfrac1{${X_}y}=\\dfrac1{12}`;
const CHOICES = [11, 12, 20, 22, 24];

// ---------- helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode; dim?: number }> = ({ t = 0, out, children, dim }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10)) * (dim === undefined ? 1 : fadeTo(f, dim, 0.15, 12));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 64, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 52, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
const Pillx: React.FC<{ x: number; y: number; t: number; out?: number; bg: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, bg, size = 52, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, background: bg, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; h?: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number }> = ({ x, y, w, h, children, border, size = 50, t = 0, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
  </H>
);
const Chip: React.FC<{ x: number; y: number; w?: number; h?: number; t?: number; out?: number; color?: string; fill?: string; size?: number; children: React.ReactNode }> = ({ x, y, w = 96, h = 72, t = 0, out, color = C.line, fill = C.card, size = 48, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `5px solid ${color}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
/** Box around a key formula. */
const Boxed: React.FC<{ x: number; y: number; tex: string; size?: number; t: number; out?: number; center?: boolean; color?: string }> = ({ x, y, tex, size = 68, t, out, center, color = POS }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, border: `6px solid ${color}`, borderRadius: 24, padding: '6px 36px', background: 'rgba(12,194,129,0.09)', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} />
    </div>
  </H>
);
/** Red strike line over its children, drawn from frame t. */
const St: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 10);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span style={{ position: 'absolute', left: -6, top: 'calc(50% - 4px)', height: 8, borderRadius: 4, width: `calc(${p * 100}% + 12px)`, background: RED, transform: 'rotate(-4deg)', transformOrigin: 'left center' }} />
    </span>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; pulses?: (i: number) => number }> = ({ x, y, size = 50, start = () => 0, pulses }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.4 }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), transform: `scale(${pulses ? 1 + 0.12 * pulse(f, pulses(i), 18) : 1})`, background: C.card, border: '4px solid transparent', borderRadius: size * 0.4, padding: `${size * 0.2}px ${size * 0.45}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const GuessCard: React.FC<{ x: number; y: number; w: number; col: string; label: string; sym: string; sc: number; q: number; big?: string; check?: boolean }> = ({ x, y, w, col, label, sym, sc, q, big, check }) => {
  const qs = pop(useCurrentFrame(), q);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 300, boxSizing: 'border-box', background: C.card, border: `8px solid ${col}`, borderRadius: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${sc})`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={{ fontSize: 52, fontWeight: 900, color: col }}>{label}</div>
      <div style={{ fontSize: big ? 130 : 110, fontWeight: 900, color: col, lineHeight: 1.1 }}>{big ?? sym}</div>
      {!big && qs > 0 && <div style={{ position: 'absolute', right: 30, top: 6, fontSize: 110, fontWeight: 900, color: INK, transform: `scale(${qs})` }}>?</div>}
      {check && <div style={{ position: 'absolute', right: 26, top: 14, fontSize: 90, fontWeight: 900, color: POS }}>✓</div>}
    </div>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tx x={960} y={115} tex={EQ} size={92} center />
      <GuessCard x={150} y={450} w={740} col={POS} label="x > 0, y > 0" sym="+  +" sc={1 + 0.06 * pulse(f, s(0, 0.15), 22)} q={s(1, 0.1)} />
      <GuessCard x={1030} y={450} w={740} col={NEG} label="one negative" sym="+  −" sc={1 + 0.06 * pulse(f, s(0, 0.5), 22)} q={s(1, 0.1)} />
      <Pillx x={960} y={780} t={s(1, 0.2)} bg={AMB} size={60} center>Guess now!</Pillx>
    </>
  );
};

// ---------- question ----------
const TERMS = ['\\dfrac1x', '\\dfrac1y', '\\dfrac1{xy}'];
const QCard: React.FC<{ x: number; y: number; w: number; m0?: number; m1?: number; p?: (i: number) => number }> = ({ x, y, w, m0 = -100, m1 = -100, p }) => {
  const f = useCurrentFrame();
  const Mk: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
    const g = ease(f, on, 18);
    return <span style={{ background: `rgba(12,194,129,${0.2 * g})`, borderRadius: 12, padding: '0 8px' }}>{children}</span>;
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 46, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      How many <Mk on={m0}>ordered pairs</Mk> <Tex tex="(x,\,y)" size={56} /> of <Mk on={m1}>nonzero integers</Mk> satisfy
      <div style={{ textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.2, marginTop: 16 }}>
        {TERMS.map((tt, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span style={{ fontSize: 64, margin: '0 8px', verticalAlign: 'middle' }}>+</span>}
            <span style={{ display: 'inline-block', transform: `scale(${1 + 0.15 * (p ? pulse(f, p(i), 16) : 0)})`, margin: '0 6px', verticalAlign: 'middle' }}>
              <Tex tex={tt} size={72} />
            </span>
          </React.Fragment>
        ))}
        <span style={{ verticalAlign: 'middle', marginLeft: 8 }}><Tex tex="=\dfrac1{12}\;?" size={72} /></span>
      </div>
    </div>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={110} y={130} w={1700} m0={s(0, 0.25)} m1={s(0, 0.65)} p={(i) => s(1, 0.1 + i * 0.22)} />
      <ChoiceRow x={110} y={640} size={60} start={(i) => 20 + i * 4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const X0 = 960;
  const D = 140;
  return (
    <>
      <Tag x={960} y={130} t={s(0, 0.05)} size={72} center>
        <span style={{ color: INK }}>x ≠ 0, y ≠ 0</span>
      </Tag>
      <H t={s(0, 0.1)}>
        <div style={{ position: 'absolute', left: X0 - 5 * D - 40, top: 394, width: 10 * D + 80, height: 8, background: INK, borderRadius: 4 }} />
      </H>
      {Array.from({ length: 11 }, (_, k) => k - 5).map((n) => (
        <H key={n} t={s(0, 0.15 + (n + 5) * 0.03)}>
          <div style={{ position: 'absolute', left: X0 + n * D - 16, top: 382, width: 32, height: 32, borderRadius: 16, background: n === 0 ? C.card : INK, border: `5px solid ${n === 0 ? RED : INK}` }} />
          <div style={{ position: 'absolute', left: X0 + n * D - 60, top: 430, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 800, color: n === 0 ? RED : INK }}>{n < 0 ? `−${-n}` : n}</div>
        </H>
      ))}
      <H t={s(0, 0.6)}>
        <div style={{ position: 'absolute', left: X0 - 50, top: 340, width: 100, height: 100, fontSize: 130, fontWeight: 900, color: RED, textAlign: 'center', lineHeight: '100px', opacity: 0.9 + 0 * f }}>✕</div>
      </H>
      <H t={s(1, 0.1)}>
        <Card x={360} y={540} w={440} size={72} border={INK}><div style={{ textAlign: 'center' }}><Tex tex="(3,\,5)" size={80} /></div></Card>
        <Card x={1120} y={540} w={440} size={72} border={INK}><div style={{ textAlign: 'center' }}><Tex tex="(5,\,3)" size={80} /></div></Card>
        <div style={{ position: 'absolute', left: 960, top: 560, transform: 'translateX(-50%)', fontSize: 110, fontWeight: 900, color: AMB }}>≠</div>
      </H>
      <Tag x={960} y={750} t={s(1, 0.5)} size={52} color={C.muted} center>example: 2 different pairs</Tag>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={120} w={1250} />
    <ChoiceRow x={90} y={660} size={46} />
    <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
  </>
);
const VEQ = `\\dfrac1x+\\dfrac1y`;
const VCard: React.FC<{ x: number; y: number; w: number; m0?: number; m1?: number }> = ({ x, y, w, m0 = -100, m1 = -100 }) => {
  const f = useCurrentFrame();
  const g0 = ease(f, m0, 16);
  const g1 = ease(f, m1, 16);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 46, fontWeight: 700, lineHeight: 1.7, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      How many ordered pairs <Tex tex="(x,\,y)" size={56} /> of nonzero integers satisfy
      <div style={{ textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.2, marginTop: 6 }}>
        <span style={{ display: 'inline-block', verticalAlign: 'middle', padding: '6px 0' }}><Tex tex={VEQ} size={72} /></span>
        <span style={{ background: `rgba(245,159,10,${0.25 * g0})`, borderRadius: 12, padding: '6px 10px', margin: '0 4px', display: 'inline-block', verticalAlign: 'middle' }}><Tex tex="-\;\dfrac1{xy}" size={72} /></span>
        <span style={{ display: 'inline-block', verticalAlign: 'middle', padding: '6px 0' }}><Tex tex="=" size={72} /></span>
        <span style={{ background: `rgba(245,159,10,${0.25 * g1})`, borderRadius: 12, padding: '6px 10px', margin: '0 4px', display: 'inline-block', verticalAlign: 'middle' }}><Tex tex="\dfrac16" size={72} /></span>
        <span style={{ display: 'inline-block', verticalAlign: 'middle', padding: '6px 0' }}><Tex tex="?" size={72} /></span>
      </div>
    </div>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={90} y={170} w={1250} />
    <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return <VCard x={160} y={230} w={1600} m0={s(0, 0.55)} m1={s(0, 0.85)} />;
};

// ---------- sol1-clear ----------
const Clear: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={s(0, 0.1)}>
        <Tx x={100} y={125} tex={EQ} size={50} />
      </H>
      <Pillx x={1100} y={130} t={s(0, 0.45)} bg={AMB} size={50}>× 12xy on every term</Pillx>
      <Tag x={1100} y={212} t={s(0, 0.7)} size={44} color={C.muted}>OK: xy ≠ 0</Tag>
      <H t={s(1, 0.05)}>
        <Tx x={100} y={285} tex={`\\dfrac{12\\cancel{${X_}}y}{\\cancel{${X_}}}+\\dfrac{12${X_}\\cancel{y}}{\\cancel{y}}+\\dfrac{12\\cancel{${X_}y}}{\\cancel{${X_}y}}=\\dfrac{\\cancel{12}${X_}y}{\\cancel{12}}`} size={52} />
      </H>
      <H t={s(1, 0.55)}>
        <Tx x={100} y={440} tex={`12y+12${X_}+12=${X_}y`} size={64} />
      </H>
      <H t={s(2, 0.3)}>
        <Tx x={100} y={545} tex={`12${X_}+12=${X_}y-12y`} size={64} />
      </H>
      <H t={s(3, 0.3)}>
        <Tx x={100} y={650} tex={`12${X_}+12=y(${X_}-12)`} size={64} />
      </H>
      <Card x={1180} y={410} w={660} h={400} size={52} border={AMB} t={s(4, 0.05)} out={s(5, 0.05)}>
        <div style={{ fontWeight: 900, marginBottom: 8 }}><Tex tex={`${X_}=12?`} size={60} /></div>
        <Tex tex="12\cdot12+12=156" size={52} />
        <div style={{ height: 10 }} />
        <Tex tex="y\cdot0=0" size={52} />
        <div style={{ height: 10 }} />
        <St t={s(4, 0.6)}><Tex tex="156=0" size={64} color={RED} /></St>
      </Card>
      <H t={s(5, 0.1)}>
        <Boxed x={1180} y={440} tex={`y=\\dfrac{12${X_}+12}{${X_}-12}`} size={72} color={INK} t={0} />
      </H>
      <Tag x={1180} y={640} t={s(5, 0.5)} size={60} color={C.muted}>x ≠ 12</Tag>
    </>
  );
};

// ---------- sol1-split ----------
const Y_FORM = `y=\\dfrac{12${X_}+12}{{\\color{#f59f0a}${X_}-12}}`;
const Split: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const o = s(3, 0.1);
  return (
    <>
      <Tx x={100} y={130} tex={Y_FORM} size={68} />
      <H t={s(1, 0.2)} out={o}>
        <Tx x={100} y={310} tex={`12(${X_}-12)=12${X_}-144`} size={64} />
      </H>
      {/* bar: 12x − 144 up to 12x + 12 */}
      <H t={s(2, 0.15)} out={o}>
        <div style={{ position: 'absolute', left: 300, top: 470, width: 760, height: 24, borderRadius: 12, background: C.line }} />
        <div style={{ position: 'absolute', left: 300, top: 470, width: 760, height: 24, borderRadius: 12, background: AMB, opacity: 0.8 }} />
        <div style={{ position: 'absolute', left: 290, top: 455, width: 10, height: 54, background: INK, borderRadius: 4 }} />
        <div style={{ position: 'absolute', left: 1060, top: 455, width: 10, height: 54, background: INK, borderRadius: 4 }} />
        <Tx x={300} y={525} tex={`12${X_}-144`} size={52} center />
        <Tx x={1060} y={525} tex={`12${X_}+12`} size={52} center />
        <div style={{ position: 'absolute', left: 680, top: 390, transform: 'translateX(-50%)', fontSize: 64, fontWeight: 900, color: AMB }}>+156</div>
      </H>
      <H t={s(2, 0.55)} out={o}>
        <Tx x={100} y={620} tex={`12${X_}+12=12(${X_}-12)+156`} size={64} />
      </H>
      <H t={s(3, 0.2)}>
        <Tx x={100} y={310} tex={`y=\\dfrac{12(${X_}-12)+156}{${X_}-12}`} size={64} />
      </H>
      <Boxed x={100} y={500} tex={`y=12+\\dfrac{156}{${X_}-12}`} size={76} t={s(3, 0.6)} />
      <Pillx x={100} y={720} t={s(4, 0.3)} bg={AMB} size={56}>x − 12 divides 156</Pillx>
    </>
  );
};

// ---------- sol1-count ----------
const PAIRS = [[1, 156], [2, 78], [3, 52], [4, 39], [6, 26], [12, 13]];
const Count: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const tw = 270;
  const gx = (i: number) => 100 + i * (tw + 20);
  const r3 = ease(f, s(3, 0.35), 10);
  const r4 = ease(f, s(4, 0.35), 10);
  return (
    <>
      <Boxed x={960} y={100} tex={`y=12+\\dfrac{156}{${X_}-12}`} size={46} t={0} center />
      <Tag x={100} y={268} t={s(0, 0.05)} size={50} color={C.muted}>divisors of 156</Tag>
      <H t={s(0, 0.15)}>
        <Tx x={520} y={264} tex="156=2\times2\times3\times13" size={56} />
      </H>
      {PAIRS.map(([a, b], i) => (
        <Chip key={i} x={gx(i)} y={345} w={tw} h={90} color={POS} t={s(0, 0.35 + i * 0.08)}>
          <Tex tex={`${a}\\cdot${b}`} size={48} />
        </Chip>
      ))}
      {PAIRS.map(([a, b], i) =>
        i < 5 ? (
          <Chip key={i} x={gx(i)} y={455} w={tw} h={90} color={NEG} t={s(2, 0.05 + i * 0.07)}>
            <Tex tex={`-${a},\\;-${b}`} size={48} />
          </Chip>
        ) : (
          <H key={i} t={s(2, 0.05 + i * 0.07)}>
            <div style={{ position: 'absolute', left: gx(i), top: 455, width: 130, height: 90, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${r3 > 0 ? RED : NEG}`, background: r3 > 0 ? 'rgba(239,67,67,0.15)' : C.card, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Tex tex="-12" size={48} color={r3 > 0 ? RED : INK} />
            </div>
            <div style={{ position: 'absolute', left: gx(i) + 140, top: 455, width: 130, height: 90, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${r4 > 0 ? RED : NEG}`, background: r4 > 0 ? 'rgba(239,67,67,0.15)' : C.card, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Tex tex="-13" size={48} color={r4 > 0 ? RED : INK} />
            </div>
          </H>
        ),
      )}
      <H t={s(1, 0.2)}>
        <Tx x={100} y={565} tex="6\times2=12" size={64} color={POS} />
        <div style={{ position: 'absolute', left: 490, top: 579, fontSize: 48, fontWeight: 800, color: POS }}>positive divisors</div>
      </H>
      <H t={s(2, 0.45)}>
        <Tx x={960} y={565} tex="12\times2=24" size={64} color={NEG} />
        <div style={{ position: 'absolute', left: 1400, top: 579, fontSize: 48, fontWeight: 800, color: NEG }}>choices for x − 12</div>
      </H>
      <H t={s(3, 0.3)} out={s(5, 0.1)}>
        <Tx x={100} y={670} tex={`${X_}-12=-12\\;\\Rightarrow\\;${X_}=0`} size={60} color={RED} />
      </H>
      <H t={s(4, 0.3)} out={s(5, 0.1)}>
        <Tx x={900} y={655} tex="y=12+\dfrac{156}{-13}=12-12=0" size={52} color={RED} />
      </H>
      <Tag x={100} y={795} t={s(4, 0.7)} out={s(5, 0.1)} size={42} color={C.muted}>They solve the cleared equation, but a zero on the bottom has no meaning</Tag>
      <H t={s(5, 0.15)}>
        <Tx x={200} y={670} tex="24-2" size={110} color={INK} />
      </H>
      <H t={s(5, 0.55)}>
        <Tx x={600} y={670} tex="=22" size={110} color={INK} />
      </H>
      <Pillx x={1050} y={690} t={s(5, 0.97)} bg={C.green} size={96}>D&nbsp;&nbsp;22</Pillx>
      <Chime at={s(5, 0.97)} />
    </>
  );
};

// ---------- sol2-box ----------
const RX = 120, RY = 260, RW = 836, RH = 396, S = 264;
const Box: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const dim = s(6, 0.05);
  const flash = 1 + 0.12 * pulse(f, s(3, 0.1), 20);
  return (
    <>
      <H t={s(0, 0.1)} out={s(5, 0.0)}>
        <Tx x={1080} y={150} tex={`${X_}y=12${X_}+12y+12`} size={60} />
      </H>
      <H t={s(0, 0.55)} out={dim}>
        <Tx x={1080} y={250} tex={`${X_}y-12${X_}-12y=12`} size={60} />
      </H>
      <H t={s(1, 0.1)} out={dim}>
        <div style={{ position: 'absolute', left: RX, top: RY, width: RW, height: RH, boxSizing: 'border-box', border: `6px solid ${INK}`, borderRadius: 8, background: C.card }} />
        <Tx x={RX + RW / 2} y={RY + RH + 14} tex={X_} size={64} center />
        <Tag x={640} y={RY + RH + 22} t={0} size={40} color={C.muted}>example picture</Tag>
      </H>
      <H t={s(1, 0.1)} out={s(4, 0.0)}>
        <div style={{ position: 'absolute', left: RX + 60, top: RY + 20, fontSize: 72, fontWeight: 900, color: C.muted }}><Tex tex={`${X_}y`} size={72} color={C.muted} /></div>
      </H>
      <H t={s(1, 0.3)} out={s(4, 0.0)}>
        <div style={{ position: 'absolute', left: 40, top: RY + RH / 2 - 40, width: 70, textAlign: 'center' }}><Tex tex="y" size={64} /></div>
      </H>
      {/* strips */}
      <H t={s(2, 0.15)} out={dim}>
        <div style={{ position: 'absolute', left: RX + RW - S, top: RY, width: S, height: RH, background: 'rgba(60,131,246,0.3)', boxSizing: 'border-box', border: `4px solid ${C.blue}` }} />
        <Tx x={RX + RW - S / 2} y={RY - 78} tex="12" size={56} center />
        <Tx x={RX + RW - S / 2} y={RY + 40} tex="12y" size={56} center />
      </H>
      <H t={s(2, 0.6)} out={dim}>
        <div style={{ position: 'absolute', left: RX, top: RY + RH - S, width: RW, height: S, background: 'rgba(60,131,246,0.3)', boxSizing: 'border-box', border: `4px solid ${C.blue}` }} />
        <Tx x={RX + RW + 14} y={RY + RH - S / 2 - 30} tex="12" size={56} />
        <Tx x={RX + 170} y={RY + RH - S / 2 - 30} tex="12x" size={56} center />
      </H>
      <H t={s(3, 0.05)} out={dim}>
        <div style={{ position: 'absolute', left: RX + RW - S, top: RY + RH - S, width: S, height: S, background: 'rgba(239,67,67,0.3)', boxSizing: 'border-box', border: `4px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 44, fontWeight: 900, color: RED, lineHeight: 1.1, transform: `scale(${flash})` }}>taken<br />twice</div>
      </H>
      <H t={s(3, 0.5)} out={dim}>
        <Tx x={1080} y={360} tex="12\times12=144" size={60} />
      </H>
      <H t={s(4, 0.1)} out={dim}>
        <div style={{ position: 'absolute', left: RX, top: RY, width: RW - S, height: RH - S, background: 'rgba(12,194,129,0.3)', boxSizing: 'border-box', border: `5px solid ${POS}` }} />
        <Tx x={RX + (RW - S) / 2} y={RY - 80} tex={`${X_}-12`} size={56} center />
        <div style={{ position: 'absolute', left: RX - 62, top: RY + (RH - S) / 2 - 36, transform: 'translateX(-50%) rotate(-90deg)', transformOrigin: 'center', width: 150, textAlign: 'center', whiteSpace: 'nowrap' }}><Tex tex="y-12" size={52} /></div>
      </H>
      <H t={s(5, 0.1)} out={dim}>
        <Tx x={1080} y={460} tex={`${X_}y-12${X_}-12y+144`} size={56} />
        <Tx x={1080} y={550} tex="=12+144" size={56} />
      </H>
      <Boxed x={1060} y={680} tex={`(${X_}-12)(y-12)=156`} size={56} t={s(5, 0.55)} />
      <H t={s(6, 0.1)}>
        <Tx x={100} y={170} tex={`(${X_}-12)(y-12)=${X_}y-12${X_}-12y+144`} size={60} />
      </H>
      <Tag x={100} y={285} t={s(6, 0.4)} size={52} color={POS}>true for every x and y</Tag>
      <Pillx x={100} y={380} t={s(6, 0.65)} bg={NEG} size={50}>Simon's Favorite Factoring Trick</Pillx>
    </>
  );
};

// ---------- sol2-count ----------
const GREEN_ROWS = [[1, 156, 13, 168], [2, 78, 14, 90], [3, 52, 15, 64], [4, 39, 16, 51], [6, 26, 18, 38], [12, 13, 24, 25]];
const PURPLE_ROWS = [[1, 156, 11, 144], [2, 78, 10, 66], [3, 52, 9, 40], [4, 39, 8, 27], [6, 26, 6, 14], [12, 13, 0, 1]];
const RH2 = 58, RY0 = 306;
const Count2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const gone = s(6, 0.0);
  return (
    <>
      <Boxed x={1010} y={110} tex={`(${X_}-12)(y-12)=156`} size={60} t={0} out={gone} center />
      <Tag x={500} y={225} t={s(0, 0.3)} out={gone} size={60} color={POS} center>+ × +</Tag>
      <Tag x={1400} y={225} t={s(0, 0.55)} out={gone} size={60} color={NEG} center>− × −</Tag>
      {GREEN_ROWS.map(([a, b, x, y], i) => (
        <H key={i} t={s(1, 0.1 + i * 0.12)} out={gone}>
          <Tx x={110} y={RY0 + i * RH2} tex={`${a}\\cdot${b}\\;\\to\\;(${x},\\,${y})`} size={48} color={POS} />
        </H>
      ))}
      <Tag x={110} y={RY0 + 6 * RH2 + 4} t={s(1, 0.8)} out={gone} size={50} color={POS}>6 and their swaps = 12</Tag>
      {PURPLE_ROWS.map(([a, b, x, y], i) => {
        const last = i === 5;
        const col = last ? RED : NEG;
        const tf = i === 0 ? s(2, 0.3) : last ? s(4, 0.05) : s(3, 0.5 + (i - 1) * 0.1);
        const tr = i === 0 ? s(3, 0.12) : tf;
        return (
          <H key={i} t={tf} out={gone}>
            <Tx x={1020} y={RY0 + i * RH2} tex={`(-${a})(-${b})`} size={48} color={col} />
            <H t={tr}>
              <Tx x={1020 + 340} y={RY0 + i * RH2} tex={`\\to\\;(${x},\\,-${y})`} size={48} color={col} />
            </H>
          </H>
        );
      })}
      <H t={s(3, 0.12)} out={s(4, 0.0)}>
        <Tx x={110} y={RY0 + 7 * RH2 + 8} tex="x=12-1=11,\;y=12-156=-144" size={48} />
      </H>
      <H t={s(4, 0.45)} out={gone}>
        <Tag x={1020} y={RY0 + 6 * RH2 + 2} t={0} size={48} color={RED}>swap:</Tag>
        <Tx x={1180} y={RY0 + 6 * RH2} tex="(-1,\,0)" size={48} color={RED} />
        <div style={{ position: 'absolute', left: 1010, top: RY0 + 6 * RH2 + 28, width: 360, height: 8, background: RED, borderRadius: 4 }} />
      </H>
      <H t={s(4, 0.05)} out={gone}>
        <div style={{ position: 'absolute', left: 1010, top: RY0 + 5 * RH2 + 28, width: 640, height: 8, background: RED, borderRadius: 4 }} />
      </H>
      <Tag x={1020} y={RY0 + 7 * RH2 + 4} t={s(5, 0.15)} out={gone} size={50} color={NEG}>5 and their swaps = 10</Tag>
      <H t={s(5, 0.6)} out={gone}>
        <Tx x={110} y={RY0 + 7 * RH2 + 40} tex="12+10=22" size={68} />
      </H>
      <H t={s(6, 0.1)}>
        <GuessCard x={150} y={230} w={740} col={POS} label="x > 0, y > 0" sym="" sc={1} q={-100} big="12" check />
        <GuessCard x={1030} y={230} w={740} col={NEG} label="one negative" sym="" sc={1} q={-100} big="10" />
      </H>
      <Card x={300} y={600} w={1320} size={50} border={AMB} t={s(7, 0.15)}>
        <div style={{ textAlign: 'center' }}>Spot: <Tex tex="xy" size={56} /> with x and y terms</div>
        <div style={{ textAlign: 'center' }}>Add the corner, make a product</div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const THead: React.FC<{ letter: string; v: string; t: number; out?: number }> = ({ letter, v, t, out }) => (
  <Card x={110} y={250} w={430} size={64} border={RED} t={t} out={out}>
    <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{letter}</span>
    {v}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tx x={960} y={85} tex={EQ} size={48} center />
      {/* A */}
      <THead letter="A" v="11" t={s(0, 0.05)} out={s(1, 0)} />
      <Chip x={700} y={265} w={400} h={90} color={INK} t={s(0, 0.2)} out={s(1, 0)}><Tex tex="(13,\,168)" size={52} /></Chip>
      <Chip x={1180} y={265} w={400} h={90} color={INK} t={s(0, 0.3)} out={s(1, 0)}><Tex tex="(168,\,13)" size={52} /></Chip>
      <Tag x={1640} y={275} t={s(0, 0.3)} out={s(1, 0)} size={80} color={RED}>=?</Tag>
      <H t={s(0, 0.4)} out={s(1, 0)}>
        <Tx x={110} y={440} tex="22\div2=11" size={96} color={RED} />
      </H>
      <Pillx x={110} y={620} t={s(0, 0.7)} out={s(1, 0)} bg={POS} size={56}>ordered: 2 pairs</Pillx>
      {/* B */}
      <THead letter="B" v="12" t={s(1, 0.05)} out={s(2, 0)} />
      <Card x={160} y={420} w={740} h={260} size={60} border={POS} t={s(1, 0.3)} out={s(2, 0)}>
        <div style={{ textAlign: 'center', color: POS }}>+ × +</div>
        <div style={{ textAlign: 'center', color: POS, fontSize: 96 }}>12</div>
      </Card>
      <H t={s(1, 0.55)} out={s(2, 0)}>
        <div style={{ position: 'absolute', left: 1020, top: 420, width: 740, height: 260, boxSizing: 'border-box', border: `6px dashed ${NEG}`, borderRadius: 28, background: C.card, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 800, color: NEG, opacity: 0.6 }}>− × −</div>
      </H>
      <Pillx x={1390} y={720} t={s(1, 0.7)} out={s(2, 0)} bg={RED} size={56} center>missing</Pillx>
      {/* C */}
      <THead letter="C" v="20" t={s(2, 0.05)} out={s(4, 0)} />
      <H t={s(2, 0.25)} out={s(4, 0)}>
        <Tx x={700} y={260} tex="24-4=20" size={84} color={RED} />
      </H>
      {['(-12)(-13)', '(-13)(-12)', '12\\cdot13', '13\\cdot12'].map((tx, i) => (
        <H key={i} t={s(2, 0.45 + i * 0.1)} out={s(4, 0)}>
          <div style={{ position: 'absolute', left: 110 + i * 440, top: 410, width: 400, height: 90, boxSizing: 'border-box', border: `5px solid ${RED}`, borderRadius: 20, background: 'rgba(239,67,67,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>
            <St t={s(2, 0.8 + i * 0.03)}><Tex tex={tx} size={52} /></St>
          </div>
        </H>
      ))}
      <H t={s(3, 0.15)} out={s(4, 0)}>
        <Tx x={110} y={560} tex="12+12=24,\;\;12+13=25" size={64} />
      </H>
      <H t={s(3, 0.5)} out={s(4, 0)}>
        <Tx x={110} y={680} tex="\to\;(24,\,25)" size={72} color={POS} />
        <div style={{ position: 'absolute', left: 560, top: 686, fontSize: 56, fontWeight: 900, color: POS }}>✓ no zeros</div>
      </H>
      {/* E */}
      <THead letter="E" v="24" t={s(4, 0.05)} />
      <H t={s(4, 0.3)}>
        <Tx x={110} y={430} tex={`(0,\\,-1):\\;\\;${X_}=0\\;\\Rightarrow\\;\\dfrac{1}{0}`} size={84} />
      </H>
      <H t={s(4, 0.6)}>
        <div style={{ position: 'absolute', left: 1200, top: 420, fontSize: 130, fontWeight: 900, color: RED }}>✕</div>
      </H>
      <Pillx x={110} y={650} t={s(4, 0.7)} bg={RED} size={56}>no meaning</Pillx>
    </>
  );
};

// ---------- variant-answer ----------
const DIVS = [1, 2, 3, 5, 6, 10, 15, 30];
const VSol: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const end = s(5, 0.05);
  return (
    <>
      <H t={s(0, 0.2)} out={end}>
        <Tx x={100} y={130} tex={`6y+6${X_}-6=${X_}y`} size={64} />
      </H>
      <H t={s(0, 0.65)} out={end}>
        <Tx x={100} y={240} tex={`${X_}y-6${X_}-6y=-6`} size={64} />
      </H>
      <H t={s(1, 0.15)} out={end}>
        <Tx x={100} y={350} tex={`(${X_}-6)(y-6)=${X_}y-6${X_}-6y+36`} size={60} />
      </H>
      <Boxed x={100} y={460} tex={`(${X_}-6)(y-6)=-6+36=30`} size={64} t={s(2, 0.25)} out={end} />
      {DIVS.map((d, i) => (
        <Chip key={d} x={100 + i * 112} y={620} w={100} h={72} color={POS} t={s(3, 0.1 + i * 0.05)} out={end}>{d}</Chip>
      ))}
      <Tag x={1020} y={626} t={s(3, 0.45)} out={end} size={50} color={POS}>8 positive</Tag>
      <H t={s(3, 0.65)} out={end}>
        <Tx x={1360} y={615} tex="8\times2=16" size={64} />
      </H>
      <H t={s(4, 0.25)} out={end}>
        <Tx x={100} y={730} tex="(-6)(-5)\to(0,\,1)" size={60} color={RED} />
        <Tx x={820} y={730} tex="\text{swap }(1,\,0)" size={60} color={RED} />
        <div style={{ position: 'absolute', left: 90, top: 762, width: 640, height: 8, background: RED, borderRadius: 4 }} />
        <div style={{ position: 'absolute', left: 810, top: 762, width: 430, height: 8, background: RED, borderRadius: 4 }} />
      </H>
      <H t={end}>
        <Tx x={700} y={330} tex="16-2" size={150} center />
      </H>
      <H t={s(5, 0.5)}>
        <Tx x={1180} y={330} tex="=14" size={150} center />
      </H>
      <Pillx x={960} y={560} t={s(5, 0.97)} bg={C.green} size={80} center>14 pairs</Pillx>
      <Chime at={s(5, 0.97)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Boxed x={960} y={160} tex={`(${X_}-12)(y-12)=156`} size={88} t={s(0, 0.1)} center />
      <Pillx x={560} y={380} t={s(0, 0.5)} bg={POS} size={60} center>+ × +</Pillx>
      <Pillx x={1360} y={380} t={s(0, 0.7)} bg={NEG} size={60} center>− × −</Pillx>
      <Card x={260} y={520} w={1400} size={56} border={RED} t={s(1, 0.15)}>
        <div style={{ textAlign: 'center' }}>Then check the rules: no zeros on the bottom</div>
        <div style={{ textAlign: 'center' }}>
          <St t={s(1, 0.6)}><Tex tex="(0,\,-1)" size={64} /></St>
        </div>
      </Card>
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
  'sol1-split': Split,
  'sol1-count': Count,
  'sol2-box': Box,
  'sol2-count': Count2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the equation on a card, a "+ +" tile and a "+ −" tile. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Only', <span key="p" style={{ color: RED }}>Positives?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, whiteSpace: 'nowrap' }}>
      <div style={{ background: C.card, borderRadius: 36, padding: '22px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
        <Tex tex={`\\dfrac1${X_}+\\dfrac1y+\\dfrac1{${X_}y}`} size={72} />
        <Tex tex="=\dfrac1{12}" size={72} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ background: C.card, border: `10px solid ${POS}`, borderRadius: 30, padding: '10px 34px', fontSize: 96, fontWeight: 900, color: POS }}>+ +</div>
        <div style={{ fontSize: 110, fontWeight: 900, color: INK }}>?</div>
        <div style={{ background: C.card, border: `10px solid ${NEG}`, borderRadius: 30, padding: '10px 34px', fontSize: 96, fontWeight: 900, color: NEG }}>+ −</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
