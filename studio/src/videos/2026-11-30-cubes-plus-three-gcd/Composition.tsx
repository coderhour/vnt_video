import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-30-cubes-plus-three-gcd';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // A = n^3+3
const VIO = C.violet; // B = (n+1)^3+3
const QC = '#0ea5e9'; // Q = 3n^2+3n+1
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const INK = C.ink;
const T = String.raw;

const col = (c: string, t: string) => T`{\color{${c}}${t}}`;
const cA = (t: string) => col(GRN, t);
const cB = (t: string) => col(VIO, t);
const cQ = (t: string) => col(QC, t);
const cR = (t: string) => col(RED, t);
const cM = (t: string) => col(C.muted, t);
const QX = T`3n^2+3n+1`;

// ---------- helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>
  );
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 60, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
/** A maths row that fades in at `t`; later steps swap the tex in place (e.g. to add the \cancel strikes). */
const TS: React.FC<{ x: number; y: number; steps: [number, string][]; size?: number; color?: string; center?: boolean; out?: number }> = ({ x, y, steps, size = 60, color = INK, center, out }) => {
  const f = useCurrentFrame();
  let cur = steps[0][1];
  for (const [t, tex] of steps) if (f >= t) cur = tex;
  return (
    <H t={steps[0][0]} out={out}>
      <Tx x={x} y={y} tex={cur} size={size} color={color} center={center} />
    </H>
  );
};
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 50, w, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined, textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number; center?: boolean }> = ({ x, y, w, children, border, size = 50, t = 0, out, center }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '18px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);
const MkAt: React.FC<{ x: number; y: number; ok: boolean; t: number; size?: number }> = ({ x, y, ok, t, size }) => (
  <H t={t}>
    <div style={{ position: 'absolute', left: x, top: y }}>
      <Mk ok={ok} size={size} />
    </div>
  </H>
);

/** Expression card: coloured border, big maths. */
const ExprCard: React.FC<{ x: number; y: number; tex: string; color: string; size?: number; w?: number }> = ({ x, y, tex, color, size = 84, w }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '14px 34px', whiteSpace: 'nowrap', textAlign: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);

// ---------- choices ----------
const CH = [27, 61, 82, 122, 244];
const CW = 280;
const CG = 24;
const chipX = (x0: number, i: number) => x0 + i * (CW + CG);
/** Row of 5 fixed-width choice chips. `start(i)` = frame it appears, `reds[i]` = frame it is struck, `glow` = frame chip i glows green. */
const ChoiceRow: React.FC<{ x: number; y: number; cw?: number; size?: number; start?: (i: number) => number; reds?: Record<number, number>; glow?: [number, number] }> = ({ x, y, cw = CW, size = 64, start = () => 0, reds = {}, glow }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: CG }}>
      {CH.map((c, i) => {
        const rd = reds[i] !== undefined ? ease(f, reds[i], 10) : 0;
        const gl = glow && glow[0] === i ? ease(f, glow[1], 14) : 0;
        return (
          <div key={i} style={{ position: 'relative', width: cw, boxSizing: 'border-box', textAlign: 'center', ...fadeUp(f, start(i), 10), background: gl > 0 ? `rgba(33,196,93,${0.18 + 0.4 * gl})` : rd > 0 ? `rgba(239,67,67,${0.1 * rd})` : C.card, border: gl > 0 ? `5px solid ${OK}` : rd > 0 ? `5px solid ${RED}` : '5px solid transparent', borderRadius: 26, padding: `${size * 0.16}px 0`, fontSize: size, fontWeight: 800, boxShadow: gl > 0 ? `0 0 ${34 * gl}px rgba(33,196,93,0.6)` : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.6, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            <span style={{ opacity: 1 - 0.45 * rd }}>{c}</span>
            {rd > 0 && <div style={{ position: 'absolute', left: 24, right: 24, top: '50%', height: 7, borderRadius: 4, background: RED, transform: `scaleX(${rd})`, transformOrigin: 'left' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; texSize?: number; exprT?: number; gcdT?: number; bigT?: number }> = ({ x, y, w, size = 52, texSize = 84, exprT = 1e6, gcdT = 1e6, bigT = 1e6 }) => {
  const f = useCurrentFrame();
  const on = f >= exprT;
  const e1 = on ? cA(T`n^3+3`) : T`n^3+3`;
  const e2 = on ? cB(T`(n+1)^3+3`) : T`(n+1)^3+3`;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div>
        As <i>n</i> ranges over all positive integers, what is the <Mark on={bigT}>largest possible value</Mark> of
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 8, whiteSpace: 'nowrap' }}>
        <Mark on={gcdT}>
          <Tex tex={T`\gcd`} size={texSize} />
        </Mark>
        <Tex tex={T`\big(\,${e1},\ ${e2}\,\big)\,?`} size={texSize} />
      </div>
    </div>
  );
};

// ---------- sol1 furniture: d badge + rule sticky ----------
const DBadge: React.FC<{ oddAt?: number }> = ({ oddAt = 1e6 }) => {
  const f = useCurrentFrame();
  const o = ease(f, oddAt, 12);
  return (
    <>
      {o > 0 && (
        <div style={{ position: 'absolute', left: 1540, top: 142, opacity: o, transform: `translateX(${(1 - o) * 20}px)`, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 48, fontWeight: 900 }}>odd</div>
      )}
      <div style={{ position: 'absolute', left: 1748, top: 112, width: 112, height: 112, borderRadius: '50%', background: C.card, border: `7px solid ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(245,159,10,0.3)' }}>
        <Tex tex={T`d`} size={72} color={AMB} />
      </div>
    </>
  );
};
const Sticky: React.FC<{ t?: number }> = ({ t = 0 }) => (
  <H t={t}>
    <div style={{ position: 'absolute', left: 1380, top: 250, width: 480, boxSizing: 'border-box', background: '#fff6d6', border: `4px solid ${AMB}`, borderRadius: 18, padding: '10px 28px 16px', transform: 'rotate(1.2deg)', boxShadow: '0 8px 20px rgba(30,40,80,0.12)' }}>
      <div style={{ fontSize: 40, fontWeight: 900, color: AMB, marginBottom: 2 }}>Rule</div>
      <div style={{ lineHeight: 1.25, whiteSpace: 'nowrap' }}>
        <div><Tex tex={T`d\mid a,\ d\mid b`} size={48} /></div>
        <div><Tex tex={T`\Rightarrow\ d\mid a-b`} size={48} /></div>
        <div><Tex tex={T`\Rightarrow\ d\mid k\cdot a`} size={48} /></div>
      </div>
    </div>
  </H>
);

// ---------- intro ----------
const NS = [4, 11, 30, 67, 128, 219];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const q = f / 34;
  const j = Math.floor(q);
  const fr = q - j;
  const seq = (k: number) => 4 - Math.abs((((k % 8) + 8) % 8) - 4);
  const hop = Math.min(1, Math.max(0, (fr - 0.7) / 0.3));
  const pos = seq(j) + (seq(j + 1) - seq(j)) * hop;
  const cx = (i: number) => 215 + i * 250;
  const pu = 1 + 0.06 * pulse(f, s(0, 0.75), 40);
  const pu2 = 1 + 0.06 * pulse(f, s(0, 0.75) + 20, 40);
  return (
    <>
      <div style={{ position: 'absolute', left: 215, top: 112, fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 20 }}>
        <Tex tex={cA(T`n^3+3`)} size={72} />
        <span style={{ color: C.muted, fontSize: 44 }}>for n = 1, 2, 3 …</span>
      </div>
      {NS.map((v, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: cx(i), top: 215, width: 230, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted }}>n = {i + 1}</div>
          <div style={{ position: 'absolute', left: cx(i), top: 275, width: 230, height: 124, boxSizing: 'border-box', background: C.card, border: `5px solid ${GRN}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, color: GRN, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{v}</div>
        </div>
      ))}
      {/* the hopping bracket under the current pair */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${cx(pos) + 10} 414 v 22 h ${250 + 210} v -22`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={cx(pos) + 10 + 230} cy={436} r={0} fill={VIO} />
      </svg>
      <div style={{ position: 'absolute', left: 960, top: 520, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: C.card, border: `6px solid ${VIO}`, borderRadius: 36, padding: '12px 56px', fontSize: 100, fontWeight: 900, color: INK, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
        <span style={{ color: C.muted, fontSize: 52, marginRight: 24 }}>shared factor</span>&gt; 50 ?
      </div>
      <div style={{ position: 'absolute', left: 560, top: 725, transform: `scale(${pu})`, background: OK, color: '#fff', borderRadius: 999, padding: '10px 70px', fontSize: 70, fontWeight: 900 }}>YES</div>
      <div style={{ position: 'absolute', left: 1130, top: 725, transform: `scale(${pu2})`, background: RED, color: '#fff', borderRadius: 999, padding: '10px 80px', fontSize: 70, fontWeight: 900 }}>NO</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={0}>
        <QCard x={110} y={140} w={1700} exprT={s(1, 0.15)} gcdT={s(2, 0.3)} bigT={s(2, 0.05)} />
      </H>
      <ChoiceRow x={212} y={560} size={64} start={(i) => (i < 3 ? s(3, 0.15 + i * 0.28) : s(4, 0.1 + (i - 3) * 0.3))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tag x={960} y={125} t={s(0, 0.05)} size={60} color={INK} center>
        GCD = the <span style={{ color: AMB }}>biggest number</span> that divides both
      </Tag>
      <H t={s(0, 0.4)}>
        <div style={{ position: 'absolute', left: 200, top: 245, display: 'flex', gap: 80, whiteSpace: 'nowrap', alignItems: 'center' }}>
          <Tex tex={cA(T`A=n^3+3`)} size={64} />
          <Tex tex={cB(T`B=(n+1)^3+3`)} size={64} />
        </div>
      </H>
      <H t={s(1, 0.08)}>
        <Tx x={200} y={400} tex={T`n=1:`} size={84} />
        <Tx x={560} y={400} tex={cA(T`1^3+3=4`)} size={84} />
      </H>
      <H t={s(1, 0.3)}>
        <Tx x={560} y={520} tex={cB(T`(1+1)^3+3=11`)} size={84} />
      </H>
      <H t={s(1, 0.62)}>
        <div style={{ position: 'absolute', left: 560, top: 650, display: 'flex', alignItems: 'center', gap: 30, whiteSpace: 'nowrap' }}>
          <Tex tex={T`\gcd(4,\,11)=1`} size={96} />
        </div>
      </H>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={70} y={150} w={1300} size={42} texSize={66} />
    <ChoiceRow x={70} y={510} cw={230} size={52} />
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 70, top: 230, background: C.card, borderRadius: 32, padding: '30px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
      <Tex tex={T`\gcd\big(${cA('n^3+5')},\ ${cB('(n+1)^3+5')}\big)`} size={84} />
    </div>
    <Tag x={70} y={450} t={0} size={58} color={C.muted}>largest possible value?</Tag>
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
  </>
);

// ---------- sol1-rule ----------
const Sol1Rule: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {/* L0: A and B share d */}
      <H t={s(0, 0.1)} out={s(1, 0.05)}>
        <ExprCard x={300} y={230} tex="n^3+3" color={GRN} size={84} w={640} />
        <ExprCard x={300} y={420} tex="(n+1)^3+3" color={VIO} size={84} w={640} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d="M 960 300 h 60 v 190 h -60 M 1020 395 h 80" fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" />
        </svg>
        <Tag x={1130} y={355} t={0} size={64} color={AMB}>shared divisor</Tag>
      </H>
      <H t={s(0, 0.5)} out={s(1, 0.05)}>
        <Tag x={460} y={640} t={0} size={52} color={C.muted}>d goes into both A and B</Tag>
      </H>
      <DBadge />
      {/* L1: the rule card, big */}
      <Card x={300} y={220} w={1300} size={56} t={s(1, 0.1)} out={s(2, 0)} border={AMB}>
        <div style={{ fontSize: 44, color: AMB, marginBottom: 6 }}>The rule</div>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`d\mid a\ \text{and}\ d\mid b`} size={72} /></div>
        <div style={{ whiteSpace: 'nowrap', marginTop: 8 }}><Tex tex={T`\Rightarrow\ d\mid a-b`} size={72} /></div>
        <div style={{ whiteSpace: 'nowrap', marginTop: 8 }}><Tex tex={T`\Rightarrow\ d\mid k\cdot a\ \ (\text{any multiple})`} size={72} /></div>
      </Card>
      <Sticky t={s(2, 0)} />
      {/* L2: tiny example */}
      <H t={s(2, 0.06)}>
        <Tx x={110} y={190} tex={T`7\mid 21,\ \ 7\mid 14`} size={72} />
      </H>
      <H t={s(2, 0.4)}>
        <Tx x={110} y={330} tex={T`7\mid 21-14=7`} size={72} />
      </H>
      <H t={s(2, 0.68)}>
        <Tx x={110} y={470} tex={T`7\mid 2\cdot 21=42`} size={72} />
      </H>
    </>
  );
};

// ---------- sol1-diff ----------
const Sol1Diff: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const q = ease(f, s(2, 0.45), 14);
  return (
    <>
      <DBadge />
      <Sticky />
      <TS x={80} y={150} size={64} steps={[[s(0, 0.2), T`(n+1)^3=n^3+3n^2+3n+1`]]} />
      <H t={s(0, 0.7)}>
        <Tag x={80} y={250} t={0} size={46} color={C.muted}>Pascal row: 1 · 3 · 3 · 1</Tag>
      </H>
      <TS
        x={80}
        y={350}
        size={62}
        steps={[
          [s(1, 0.05), T`${cB(T`(n^3+3n^2+3n+1+3)`)}-${cA(T`(n^3+3)`)}`],
          [s(1, 0.4), T`${cB(T`(\cancel{n^3}+3n^2+3n+1+\cancel{3})`)}-${cA(T`(\cancel{n^3}+\cancel{3})`)}`],
        ]}
      />
      <TS x={80} y={470} size={62} steps={[[s(1, 0.75), T`=\ ${QX}`]]} />
      <H t={s(2, 0.2)}>
        <div style={{ position: 'absolute', left: 80, top: 540, transform: `scale(${1 + 0.06 * pulse(f, s(2, 0.45), 20)})`, transformOrigin: 'left center', background: C.card, border: `7px solid ${QC}`, borderRadius: 26, padding: '12px 40px', whiteSpace: 'nowrap', boxShadow: `0 0 ${30 * q}px rgba(14,165,233,0.45)` }}>
          <Tex tex={T`Q=${QX}`} size={84} color={QC} />
        </div>
      </H>
      <TS x={80} y={690} size={72} steps={[[s(2, 0.5), T`d\mid ${cQ('Q')}`]]} />
    </>
  );
};

// ---------- sol1-knock ----------
const Ladder: React.FC<{ marks: [number, number, number] }> = ({ marks }) => {
  const f = useCurrentFrame();
  const items = [T`n^3`, T`n^2`, T`n`];
  return (
    <>
      {items.map((t, i) => {
        const on = ease(f, marks[i], 12);
        const past = i < 2 ? ease(f, marks[i + 1], 12) : 0;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 900 + i * 210, top: 600, width: 140, height: 96, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: on > 0 ? C.card : 'transparent', border: `5px solid ${on > 0 ? (i === 2 ? AMB : C.line) : C.line}`, borderRadius: 20, opacity: 0.35 + 0.65 * on - 0.45 * past * on, boxShadow: i === 2 && on > 0 ? '0 0 26px rgba(245,159,10,0.5)' : undefined }}>
              <Tex tex={t} size={60} color={i === 2 ? AMB : INK} />
            </div>
            {i < 2 && <div style={{ position: 'absolute', left: 1050 + i * 210, top: 610, fontSize: 64, fontWeight: 900, color: C.muted, opacity: on }}>→</div>}
          </div>
        );
      })}
    </>
  );
};
const Sol1Knock: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const aha = ease(f, s(3, 0.55), 12);
  const ps = 1 + 0.07 * pulse(f, s(3, 0.55), 26);
  return (
    <>
      <DBadge />
      <Sticky />
      <TS x={80} y={130} size={60} steps={[[s(0, 0.1), T`3\,${cA('(n^3+3)')}=3n^3+9`]]} />
      <TS x={80} y={215} size={60} steps={[[s(1, 0.1), T`n\cdot ${cQ('Q')}=3n^3+3n^2+n`]]} />
      <TS
        x={80}
        y={300}
        size={60}
        steps={[
          [s(2, 0.08), T`(3n^3+3n^2+n)-(3n^3+9)`],
          [s(2, 0.35), T`(\cancel{3n^3}+3n^2+n)-(\cancel{3n^3}+9)`],
        ]}
      />
      <TS x={80} y={385} size={60} steps={[[s(2, 0.6), T`=3n^2+n-9\ \ \Rightarrow\ \ d\mid 3n^2+n-9`]]} />
      <TS
        x={80}
        y={480}
        size={60}
        steps={[
          [s(3, 0.08), T`${cQ('(3n^2+3n+1)')}-(3n^2+n-9)`],
          [s(3, 0.35), T`${cQ('(\\cancel{3n^2}+3n+1)')}-(\cancel{3n^2}+n-9)`],
        ]}
      />
      <H t={s(3, 0.55)}>
        <div style={{ position: 'absolute', left: 80, top: 580, transform: `scale(${ps})`, transformOrigin: 'left center', background: 'rgba(245,159,10,0.16)', border: `8px solid ${AMB}`, borderRadius: 30, padding: '10px 44px', whiteSpace: 'nowrap', boxShadow: `0 0 ${46 * aha}px rgba(245,159,10,0.65)` }}>
          <Tex tex={T`d\mid 2n+10`} size={110} />
        </div>
        <Tag x={900} y={725} t={0} size={52} color={AMB}>no more cubes!</Tag>
      </H>
      <Ladder marks={[s(0, 0.1), s(2, 0.6), s(3, 0.55)]} />
    </>
  );
};

// ---------- sol1-odd ----------
const Sol1Odd: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const oddT = s(2, 0.55);
  const tile = (x: number, tex: string, i: number) => {
    const on = f >= s(1, 0.3) ? (Math.floor((f - s(1, 0.3)) / 45) % 2 === i ? 1 : 0.35) : 1;
    return (
      <div style={{ position: 'absolute', left: x, top: 235, width: 230, height: 110, boxSizing: 'border-box', background: C.card, border: `6px solid ${AMB}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: on }}>
        <Tex tex={tex} size={72} />
      </div>
    );
  };
  return (
    <>
      <DBadge oddAt={oddT} />
      <Sticky />
      <TS x={80} y={140} size={60} steps={[[s(0, 0.08), T`${cQ('Q')}=3n^2+3n+1`], [s(0, 0.4), T`${cQ('Q')}=3n^2+3n+1=3n(n+1)+1`]]} />
      <H t={s(1, 0.1)}>
        {tile(80, T`n`, 0)}
        {tile(340, T`n+1`, 1)}
        <Tag x={80} y={355} t={0} size={46} color={AMB}>one of the two is even</Tag>
      </H>
      <TS x={640} y={250} size={56} steps={[[s(1, 0.5), T`\Rightarrow\ 3n(n+1)\ \text{is even}`]]} />
      <TS x={80} y={440} size={60} steps={[[s(2, 0.12), T`\text{even}+1=\text{odd}`], [s(2, 0.35), T`\text{even}+1=\text{odd}\ \Rightarrow\ ${cQ('Q')}\ \text{odd},\ \ d\ \text{odd}`]]} />
      <TS
        x={80}
        y={545}
        size={62}
        steps={[
          [s(3, 0.1), T`2n+10=2(n+5)`],
          [s(3, 0.4), T`2n+10=${cM(T`2`)}\,(n+5)`],
        ]}
      />
      <H t={s(3, 0.4)}>
        <Tag x={790} y={560} t={0} size={44} color={C.muted}>an odd d can't use the 2</Tag>
      </H>
      <H t={s(3, 0.65)}>
        <div style={{ position: 'absolute', left: 80, top: 650, background: 'rgba(245,159,10,0.16)', border: `7px solid ${AMB}`, borderRadius: 26, padding: '6px 40px', whiteSpace: 'nowrap' }}>
          <Tex tex={T`d\mid n+5`} size={90} />
        </div>
      </H>
    </>
  );
};

// ---------- sol1-plug ----------
const Sol1Plug: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <DBadge oddAt={0} />
      <Sticky />
      <TS x={80} y={130} size={62} steps={[[s(0, 0.15), T`${cA('n^3+3')}\quad\text{and}\quad n+5`]]} />
      <TS x={80} y={220} size={58} steps={[[s(1, 0.25), T`n^3+125=(n+5)(n^2-5n+25)`]]} />
      <H t={s(1, 0.7)}>
        <Tx x={80} y={295} tex={cM(T`125=5^3`)} size={52} />
      </H>
      <TS x={80} y={370} size={58} steps={[[s(2, 0.1), T`${cA('n^3+3')}=(n+5)(n^2-5n+25)${cR('-122')}`]]} />
      <H t={s(2, 0.6)}>
        <Tx x={80} y={450} tex={T`${cR('-122')}=3-125`} size={52} />
      </H>
      <TS x={80} y={535} size={66} steps={[[s(3, 0.1), T`d\mid 122=2\cdot 61`], [s(4, 0.2), T`d\mid 122=${cR('\\cancel{2}')}\cdot 61`]]} />
      <H t={s(4, 0.4)}>
        <div style={{ position: 'absolute', left: 80, top: 640, background: 'rgba(245,159,10,0.16)', border: `7px solid ${AMB}`, borderRadius: 26, padding: '4px 40px', whiteSpace: 'nowrap' }}>
          <Tex tex={T`d=1\ \text{or}\ 61`} size={84} />
        </div>
      </H>
    </>
  );
};

// ---------- sol1-check ----------
const Sol1Check: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const ts = s(3, 0.8);
  return (
    <>
      <DBadge oddAt={0} />
      <Sticky />
      <TS x={80} y={150} size={72} steps={[[s(0, 0.2), T`n=56,\qquad n+5=61`]]} />
      <TS x={80} y={290} size={64} steps={[[s(1, 0.12), T`${cA('56^3+3')}=175\,619=61\times 2879`]]} />
      <TS x={80} y={430} size={64} steps={[[s(2, 0.12), T`${cB('57^3+3')}=185\,196=61\times 3036`]]} />
      <H t={s(3, 0.1)}>
        <Tag x={80} y={570} t={0} size={52} color={C.muted}>both are multiples of 61</Tag>
      </H>
      <Answer x={1100} y={690} value="61" start={ts} chime={CHIME} />
      <Confetti x={1100} y={690} start={ts} seed={7} />
      <H t={ts + 6}>
        <div style={{ position: 'absolute', left: 1260, top: 655, background: OK, color: '#fff', borderRadius: 999, padding: '2px 44px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>choice B</div>
      </H>
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const X0 = 212;
  const cc = (i: number) => chipX(X0, i) + CW / 2;
  const lab = (i: number, t: number, text: React.ReactNode, color: string) => (
    <Tag key={i} x={cc(i)} y={285} t={t} size={48} color={color} center>
      {text}
    </Tag>
  );
  return (
    <>
      <ChoiceRow x={X0} y={140} size={68} start={(i) => s(0, 0.2 + i * 0.12)} reds={{ 2: s(2, 0.2), 3: s(2, 0.45), 4: s(2, 0.7), 0: s(4, 0.35) }} glow={[1, s(5, 0.2)]} />
      {lab(2, s(2, 0.2), 'even', RED)}
      {lab(3, s(2, 0.45), 'even', RED)}
      {lab(4, s(2, 0.7), 'even', RED)}
      <H t={s(4, 0.35)}>
        <Tx x={cc(0)} y={278} tex={cR(T`27=3^3`)} size={52} center />
      </H>
      <H t={s(5, 0.35)}>
        <Tx x={cc(1)} y={278} tex={T`n=56\ \checkmark`} size={52} center color={OK} />
      </H>
      <TS x={X0} y={400} size={66} steps={[[s(1, 0.2), T`d\mid ${cQ('Q')},\ \ ${cQ('Q')}\ \text{odd}`]]} />
      <TS x={X0} y={510} size={62} steps={[[s(3, 0.12), T`${cQ('Q')}=3\cdot n(n+1)+1`]]} />
      <TS x={X0} y={610} size={62} steps={[[s(3, 0.45), T`${cQ('Q')}\div 3\ \text{leaves remainder}\ 1`]]} />
      <Card x={X0} y={720} w={1490} size={50} t={s(6, 0.3)} border={VIO}>
        <span style={{ color: VIO }}>When?</span> Choices are given and a quick test rules most out
      </Card>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ letter: string; value: string; t: number; out?: number }> = ({ letter, value, t, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: 100, top: 120, display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(239,67,67,0.1)', border: `6px solid ${RED}`, borderRadius: 999, padding: '4px 44px 4px 24px', fontSize: 64, fontWeight: 900 }}>
      <span style={{ background: RED, color: '#fff', borderRadius: '50%', width: 76, height: 76, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</span>
      {value}
    </div>
  </H>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const gE = s(3, 0);
  const gD = s(5, 0);
  const gC = s(7, 0);
  return (
    <>
      {/* E: 244 */}
      <TrapHead letter="E" value="244" t={0} out={gE} />
      <H t={0} out={gE}>
        <Tx x={100} y={240} tex={T`244=4\times 61`} size={76} />
      </H>
      <H t={s(0, 0.3)} out={gE}>
        <div style={{ position: 'absolute', left: 100, top: 370, width: 1180, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '14px 36px 22px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          <div style={{ fontSize: 42, fontWeight: 800, color: RED, marginBottom: 4 }}>A longer route</div>
          <div style={{ whiteSpace: 'nowrap', opacity: ease(useCurrentFrame(), s(0, 0.6), 12) }}><Tex tex={T`4${cQ('Q')}=3(2n+1)^2+1`} size={60} /></div>
          <div style={{ whiteSpace: 'nowrap', marginTop: 6, opacity: ease(useCurrentFrame(), s(1, 0.05), 12) }}><Tex tex={T`d\mid 2n+10:\ \ 2n+1\equiv -9\pmod d`} size={60} /></div>
          <div style={{ whiteSpace: 'nowrap', marginTop: 6, opacity: ease(useCurrentFrame(), s(1, 0.55), 12) }}><Tex tex={T`4${cQ('Q')}\equiv 3\cdot 81+1=244\pmod d`} size={60} /></div>
        </div>
      </H>
      <TS x={100} y={240} size={76} steps={[[s(2, 0.3), T`244=${cR('\\cancel{4}')}\times 61`]]} out={gE} />
      <H t={s(2, 0.6)} out={gE}>
        <div style={{ position: 'absolute', left: 1000, top: 250, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '2px 40px', fontSize: 56, fontWeight: 900 }}>
          <span style={{ color: C.muted, fontSize: 44 }}>d odd →</span> 61
        </div>
      </H>
      {/* D: 122 */}
      <TrapHead letter="D" value="122" t={gE} out={gD} />
      <H t={gE + 20} out={gD}>
        <Tx x={100} y={250} tex={T`d\mid 122=2\cdot 61`} size={76} />
        <Tag x={100} y={365} t={0} size={46} color={C.muted}>Solution 1, one step too early</Tag>
      </H>
      <H t={s(4, 0.1)} out={gD}>
        <div style={{ position: 'absolute', left: 100, top: 480, display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap' }}>
          <Tex tex={T`122\ \text{is even},\ \ ${cQ('Q')}\ \text{is odd}`} size={72} />
          <Mk ok={false} size={64} />
        </div>
      </H>
      {/* C: 82 */}
      <TrapHead letter="C" value="82" t={gD} out={gC} />
      <H t={gD + 20} out={gC}>
        <div style={{ position: 'absolute', left: 100, top: 260, display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap' }}>
          <Tex tex={T`82\ \text{is even}`} size={76} />
          <Mk ok={false} size={64} />
        </div>
      </H>
      <H t={s(6, 0.15)} out={gC}>
        <div style={{ position: 'absolute', left: 100, top: 390, width: 1180, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '14px 36px 22px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          <div style={{ fontSize: 42, fontWeight: 800, color: RED, marginBottom: 4 }}>On the longer route</div>
          <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`3\cdot 81+1=244`} size={60} /></div>
          <div style={{ whiteSpace: 'nowrap', marginTop: 6, opacity: ease(useCurrentFrame(), s(6, 0.5), 12) }}>
            <Tex tex={T`${cR('\\cancel{3\\cdot}')}\,81+1=82`} size={60} />
          </div>
        </div>
      </H>
      <Tag x={1320} y={450} t={s(6, 0.65)} out={gC} size={46} color={RED} w={520}>
        the dropped 3 × is what turns 244 into 82
      </Tag>
      {/* A: 27 */}
      <TrapHead letter="A" value="27" t={gC} />
      <H t={gC + 20}>
        <Tx x={100} y={260} tex={T`27=3^3`} size={80} />
        <Tag x={100} y={380} t={0} size={46} color={C.muted}>threes are everywhere here</Tag>
      </H>
      <H t={s(8, 0.15)}>
        <div style={{ position: 'absolute', left: 100, top: 500, display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap' }}>
          <Tex tex={T`${cQ('Q')}\div 3\ \text{leaves remainder}\ 1`} size={68} />
          <Mk ok={false} size={64} />
        </div>
      </H>
      <H t={s(8, 0.55)}>
        <Tag x={100} y={620} t={0} size={52} color={RED}>so no 3 can be shared</Tag>
      </H>
    </>
  );
};

// ---------- variant ----------
const VariantQ: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={s(0, 0.3)}>
        <div style={{ position: 'absolute', left: 960, top: 150, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 36, whiteSpace: 'nowrap' }}>
          <Tex tex={cM(T`+3`)} size={110} />
          <Tex tex={T`\to`} size={110} />
          <Tex tex={col(AMB, '+5')} size={110} />
        </div>
      </H>
      <H t={s(1, 0.1)}>
        <div style={{ position: 'absolute', left: 960, top: 340, transform: 'translateX(-50%)', background: C.card, borderRadius: 32, padding: '30px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <Tex tex={T`\gcd\big(${cA('n^3+5')},\ ${cB('(n+1)^3+5')}\big)`} size={100} />
        </div>
      </H>
      <Tag x={960} y={600} t={s(1, 0.5)} size={60} color={C.muted} center>largest possible value? (no choices)</Tag>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const ts = s(4, 0.38); // pause right after "one hundred sixty-nine" (2.28-2.77 s of 6.2 s)
  return (
    <>
      <H t={s(0, 0.4)}>
        <div style={{ position: 'absolute', left: 80, top: 140, background: C.card, border: `7px solid ${QC}`, borderRadius: 26, padding: '8px 36px', whiteSpace: 'nowrap' }}>
          <Tex tex={T`Q=${QX}`} size={72} color={QC} />
        </div>
      </H>
      <TS x={80} y={280} size={62} steps={[[s(1, 0.12), T`d\mid 2n+16=2(n+8)`]]} />
      <TS x={80} y={375} size={62} steps={[[s(1, 0.6), T`${cQ('Q')}\ \text{odd}\ \Rightarrow\ d\mid n+8`]]} />
      <TS x={80} y={480} size={62} steps={[[s(2, 0.1), T`n^3+5=(n^3+512)-507`]]} />
      <TS x={80} y={575} size={62} steps={[[s(2, 0.5), T`=(n+8)(n^2-8n+64)${cR('-507')}`]]} />
      <TS x={80} y={690} size={66} steps={[[s(3, 0.15), T`d\mid 507=3\cdot 13\cdot 13`], [s(3, 0.7), T`d\mid 507=${cR('\\cancel{3}')}\cdot 13\cdot 13`]]} />
      <Answer x={1500} y={420} value="169" start={ts} chime={CHIME} />
      <Confetti x={1500} y={420} start={ts} seed={11} />
      <H t={s(4, 0.5)}>
        <div style={{ position: 'absolute', left: 1500, top: 565, transform: 'translateX(-50%)', background: C.card, border: `5px solid ${OK}`, borderRadius: 26, padding: '4px 34px', whiteSpace: 'nowrap' }}>
          <Tex tex={T`n=161:\ 161+8=169`} size={52} />
        </div>
      </H>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const steps = [T`n^3`, T`n^2`, T`n`, T`\text{a number}`];
  const x = [180, 570, 960, 1320];
  const w = [220, 220, 220, 380];
  return (
    <>
      {steps.map((t, i) => {
        const p = ease(f, s(0, 0.1 + i * 0.16), 12);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x[i], top: 150, width: w[i], height: 120, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, border: `6px solid ${i === 3 ? AMB : C.line}`, borderRadius: 26, opacity: p, transform: `scale(${0.9 + 0.1 * p})`, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
              <Tex tex={t} size={72} color={i === 3 ? AMB : INK} />
            </div>
            {i < 3 && (
              <div style={{ position: 'absolute', left: x[i] + w[i] + 20, top: 160, fontSize: 90, fontWeight: 900, color: C.muted, opacity: p }}>→</div>
            )}
          </div>
        );
      })}
      <Card x={150} y={320} w={1620} size={48} t={s(0, 0.6)} border={GRN}>
        <span style={{ color: GRN }}>Shrink the pair:</span> subtract and combine until a number is left
      </Card>
      <Card x={150} y={480} w={1620} size={48} t={s(1, 0.1)} border={VIO}>
        <div>Throw out primes that can't divide both</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', marginTop: 4 }}>
          <span style={{ color: C.muted, fontSize: 44 }}>here:</span>
          <Tex tex={cR('\\cancel{2}')} size={72} />
          <Tex tex={cR('\\cancel{3}')} size={72} />
        </div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-rule': Sol1Rule,
  'sol1-diff': Sol1Diff,
  'sol1-knock': Sol1Knock,
  'sol1-odd': Sol1Odd,
  'sol1-plug': Sol1Plug,
  'sol1-check': Sol1Check,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Pause2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two expression cards joined by a bracket to a "gcd = ?" badge. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Factor', <span key="t" style={{ color: VIO }}>Over 50?</span>]}>
    <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <div style={{ background: C.card, border: `7px solid ${GRN}`, borderRadius: 28, padding: '10px 28px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)', textAlign: 'center' }}>
          <Tex tex={T`n^3+3`} size={68} color={GRN} />
        </div>
        <div style={{ background: C.card, border: `7px solid ${VIO}`, borderRadius: 28, padding: '10px 28px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)', textAlign: 'center' }}>
          <Tex tex={T`(n+1)^3+3`} size={68} color={VIO} />
        </div>
      </div>
      <svg width={70} height={250} viewBox="0 0 70 250">
        <path d="M 4 40 h 26 v 170 h -26 M 30 125 h 36" fill="none" stroke={AMB} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ background: AMB, color: '#fff', borderRadius: 36, padding: '16px 30px', fontSize: 76, fontWeight: 900, lineHeight: 1.05, textAlign: 'center', boxShadow: '0 10px 30px rgba(245,159,10,0.4)' }}>
        <div>gcd</div>
        <div>= ?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
// keep helpers referenced (clamp used by tooling in siblings)
void clamp;
void NUNITO;
void pop;
