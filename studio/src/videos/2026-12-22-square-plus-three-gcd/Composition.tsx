import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import type { Timeline } from '../../lib/Explainer';

export const SLUG = '2026-12-22-square-plus-three-gcd';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // A = n^2+3
const BLU = '#0ea5e9'; // B = (n+1)^2+3
const VIO = C.violet; // the gap 2n+1
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const INK = C.ink;
const T = String.raw;

const col = (c: string, t: string) => T`{\color{${c}}${t}}`;
const cA = (t: string) => col(GRN, t);
const cB = (t: string) => col(BLU, t);
const cG = (t: string) => col(VIO, t);
const cR = (t: string) => col(RED, t);
const cOK = (t: string) => col(OK, t);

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
/** A maths row that fades in at the first step's frame; later steps swap the tex in place. */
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
const MkAt: React.FC<{ x: number; y: number; ok: boolean; t: number; size?: number; out?: number }> = ({ x, y, ok, t, size, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y }}>
      <Mk ok={ok} size={size} />
    </div>
  </H>
);
const Pill: React.FC<{ x: number; y: number; t: number; color: string; size?: number; children: React.ReactNode; out?: number }> = ({ x, y, t, color, size = 52, children, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '2px 40px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
/** Boxed expression card. */
const Box: React.FC<{ x: number; y: number; tex: string; color: string; size?: number; t?: number; glow?: number }> = ({ x, y, tex, color, size = 84, t = 0, glow }) => {
  const f = useCurrentFrame();
  const g = glow === undefined ? 0 : ease(f, glow, 12);
  const ps = glow === undefined ? 1 : 1 + 0.07 * pulse(f, glow, 26);
  return (
    <H t={t}>
      <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${ps})`, transformOrigin: 'left center', background: C.card, border: `7px solid ${color}`, borderRadius: 26, padding: '8px 40px', whiteSpace: 'nowrap', boxShadow: `0 0 ${46 * g}px ${color}88, 0 8px 30px rgba(30,40,80,0.08)` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </H>
  );
};

// ---------- choices ----------
const CH = [38, 76, 77, 78, 153];
const CW = 280;
const CG = 24;
const chipX = (x0: number, i: number) => x0 + i * (CW + CG);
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
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; texSize?: number; exprT?: number; gcdT?: number }> = ({ x, y, w, size = 52, texSize = 84, exprT = 1e6, gcdT = 1e6 }) => {
  const f = useCurrentFrame();
  const on = f >= exprT;
  const e1 = on ? cA(T`n^2+3`) : T`n^2+3`;
  const e2 = on ? cB(T`(n+1)^2+3`) : T`(n+1)^2+3`;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div>
        For how many integers <i>n</i> with <Tex tex={T`1\le n\le 1000`} size={size * 1.05} /> is
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 8, whiteSpace: 'nowrap' }}>
        <Mark on={gcdT}>
          <Tex tex={T`\gcd\big(\,${e1},\ ${e2}\,\big)>1\,?`} size={texSize} />
        </Mark>
      </div>
    </div>
  );
};

// ---------- sol1 furniture ----------
const DBadge: React.FC = () => (
  <div style={{ position: 'absolute', left: 1748, top: 112, width: 112, height: 112, borderRadius: '50%', background: C.card, border: `7px solid ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(245,159,10,0.3)' }}>
    <Tex tex={T`d`} size={72} color={AMB} />
  </div>
);
/** Left column of Solution 1: tiles A and B stay, and the "d divides…" list grows. */
const Left: React.FC<{ items?: [string, number][]; stamp?: number }> = ({ items = [], stamp }) => {
  const f = useCurrentFrame();
  const st = stamp === undefined ? 0 : ease(f, stamp, 12);
  const tile = (y: number, tex: string, c: string) => (
    <div style={{ position: 'absolute', left: 50, top: y, width: 540, height: 100, boxSizing: 'border-box', background: C.card, border: `6px solid ${st > 0 ? OK : c}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={52} color={c} />
      {st > 0 && (
        <div style={{ position: 'absolute', right: -14, top: -22, opacity: st, transform: `scale(${0.6 + 0.4 * st})` }}>
          <Mk ok size={56} />
        </div>
      )}
    </div>
  );
  return (
    <>
      {tile(130, T`A=n^2+3`, GRN)}
      {tile(245, T`B=(n+1)^2+3`, BLU)}
      {items.length > 0 && <div style={{ position: 'absolute', left: 60, top: 372, fontSize: 40, fontWeight: 900, color: C.muted }}>d divides…</div>}
      {items.map(([tex, t], i) => {
        const q = ease(f, t, 12);
        return (
          <div key={i} style={{ position: 'absolute', left: 50, top: 425 + i * 100, opacity: q, transform: `translateX(${(1 - q) * -30}px)`, background: 'rgba(245,159,10,0.14)', border: `5px solid ${AMB}`, borderRadius: 22, padding: '4px 34px', whiteSpace: 'nowrap' }}>
            <Tex tex={tex} size={56} />
          </div>
        );
      })}
    </>
  );
};
const L_GAP = T`d\mid 2n+1`;
const L_N6 = T`d\mid n-6`;
const L_13 = T`d\mid 13`;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const colX = [140, 1020];
  const arc = ease(f, s(0, 0.86), 20);
  const tile = (x: number, base: string, val: string, t: number, c: string) => (
    <div style={{ position: 'absolute', left: x, top: 110, width: 760, height: 150, boxSizing: 'border-box', background: C.card, border: `7px solid ${c}`, borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
      <Tex tex={base} size={92} />
      <span style={{ opacity: ease(f, t, 12), whiteSpace: 'nowrap' }}>
        <Tex tex={val} size={92} />
      </span>
    </div>
  );
  const frow = (x: number, pre: string, t: number) => (
    <H t={t}>
      <div style={{ position: 'absolute', left: x + 40, top: 330, whiteSpace: 'nowrap' }}>
        <Tex tex={pre} size={88} />
      </div>
      <div style={{ position: 'absolute', left: x + 40 + 375, top: 322, background: 'rgba(33,196,93,0.2)', border: `6px solid ${OK}`, borderRadius: 24, padding: '2px 26px', width: 150, boxSizing: 'border-box', textAlign: 'center' }}>
        <Tex tex={T`13`} size={88} color={OK} />
      </div>
    </H>
  );
  return (
    <>
      {tile(colX[0], T`6^2+3`, T`\,=\,39`, s(0, 0.55), GRN)}
      {tile(colX[1], T`7^2+3`, T`\,=\,52`, s(0, 0.66), BLU)}
      {frow(colX[0], T`39=3\times`, s(0, 0.8))}
      {frow(colX[1], T`52=4\times`, s(0, 0.84))}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d="M 640 445 Q 1030 620 1450 445" fill="none" stroke={OK} strokeWidth={10} strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={1000 * (1 - arc)} />
      </svg>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={0}>
        <QCard x={110} y={140} w={1700} exprT={s(2, 0.15)} gcdT={s(2, 0.7)} />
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
      <H t={s(0, 0.02)}>
        <div style={{ position: 'absolute', left: 150, top: 125, background: C.card, borderRadius: 28, padding: '14px 34px', whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          <Mark on={s(0, 0.45)}>
            <Tex tex={T`\gcd\big(\,${cA('A')},\ ${cB('B')}\,\big)>1`} size={88} />
          </Mark>
        </div>
      </H>
      <Pill x={1140} y={140} t={s(0, 0.6)} color={AMB} size={56}>share a factor</Pill>
      <H t={s(1, 0.08)}>
        <Tx x={150} y={330} tex={T`n=1:`} size={80} />
        <Tx x={470} y={330} tex={cA(T`1^2+3=4`)} size={80} />
        <Tx x={1000} y={330} tex={cB(T`2^2+3=7`)} size={80} />
      </H>
      <H t={s(1, 0.4)}>
        <div style={{ position: 'absolute', left: 470, top: 470, display: 'flex', alignItems: 'center', gap: 30, whiteSpace: 'nowrap' }}>
          <Tex tex={T`\gcd(4,\,7)=1`} size={96} />
        </div>
      </H>
      <MkAt x={1280} y={485} ok={false} t={s(1, 0.55)} size={80} />
      <Tag x={470} y={630} t={s(1, 0.7)} size={56} color={RED}>n = 1 fails</Tag>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={70} y={150} w={1300} size={42} texSize={60} />
    <ChoiceRow x={70} y={510} cw={230} size={52} />
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 70, top: 200, background: C.card, borderRadius: 32, padding: '26px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
      <div style={{ fontSize: 56, fontWeight: 800 }}>
        <Tex tex={T`1\le n\le 300:`} size={56} />
      </div>
      <Tex tex={T`\gcd\big(${cA('n^2+1')},\ ${cB('(n+1)^2+1')}\big)>1\,?`} size={62} />
    </div>
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
  </>
);

// ---------- sol1-rule ----------
const Sol1Rule: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Left />
      <DBadge />
      <H t={s(0, 0.2)} out={s(1, 0)}>
        <Tag x={700} y={150} t={0} size={54} color={C.muted}>d = a factor shared by A and B</Tag>
      </H>
      <Card x={650} y={190} w={1050} size={56} t={s(1, 0.1)} border={AMB}>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={T`d\mid a\ \text{and}\ d\mid b`} size={56} /></div>
        <div style={{ whiteSpace: 'nowrap', marginTop: 6 }}><Tex tex={T`\Rightarrow\ d\mid a-b`} size={56} /></div>
        <div style={{ whiteSpace: 'nowrap', marginTop: 6 }}><Tex tex={T`\Rightarrow\ d\mid k\cdot a\ \ (\text{any multiple})`} size={56} /></div>
      </Card>
      <TS x={660} y={530} steps={[[s(2, 0.05), T`3\mid 15,\ \ 3\mid 9`]]} size={64} />
      <TS x={660} y={615} steps={[[s(2, 0.35), T`3\mid 15-9=6`]]} size={64} />
      <TS x={660} y={700} steps={[[s(2, 0.7), T`3\mid 2\cdot 15=30`]]} size={64} />
    </>
  );
};

// ---------- sol1-gap ----------
const Sol1Gap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Left items={[[L_GAP, s(2, 0.5)]]} />
      <DBadge />
      <TS
        x={660}
        y={130}
        size={60}
        steps={[
          [s(0, 0.12), T`${cB('(n+1)^2+3')}=n^2+2n+1+3`],
          [s(0, 0.6), T`${cB('(n+1)^2+3')}=n^2+2n+4`],
        ]}
      />
      <TS
        x={660}
        y={265}
        size={60}
        steps={[
          [s(1, 0.05), T`(n^2+2n+4)-(n^2+3)`],
          [s(1, 0.4), T`(\cancel{n^2}+2n+4)-(\cancel{n^2}+3)`],
        ]}
      />
      <TS x={660} y={375} size={64} steps={[[s(1, 0.7), T`=\ ${cG('2n+1')}`]]} />
      <Box x={660} y={520} tex={T`d\mid ${cG('2n+1')}`} color={AMB} size={92} t={s(2, 0.1)} />
      <Tag x={1240} y={545} t={s(2, 0.3)} size={56} color={VIO}>the gap</Tag>
    </>
  );
};

// ---------- sol1-knock ----------
const Sol1Knock: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Left items={[[L_GAP, 0], [L_N6, s(2, 0.7)], [L_13, s(4, 0.55)]]} />
      <DBadge />
      <TS x={660} y={120} size={56} steps={[[s(0, 0.1), T`2${cA('(n^2+3)')}=2n^2+6`]]} />
      <TS x={660} y={205} size={56} steps={[[s(1, 0.1), T`n\,(${cG('2n+1')})=2n^2+n`]]} />
      <TS
        x={660}
        y={295}
        size={56}
        steps={[
          [s(2, 0.08), T`(2n^2+6)-(2n^2+n)`],
          [s(2, 0.35), T`(\cancel{2n^2}+6)-(\cancel{2n^2}+n)`],
        ]}
      />
      <TS x={660} y={380} size={56} steps={[[s(2, 0.55), T`=\ 6-n\ \ \Rightarrow\ \ d\mid n-6`]]} />
      <TS x={660} y={480} size={56} steps={[[s(3, 0.1), T`${cG('(2n+1)')}-2(n-6)`]]} />
      <TS
        x={660}
        y={570}
        size={56}
        steps={[
          [s(4, 0.08), T`=\ 2n+1-2n+12`],
          [s(4, 0.35), T`=\ \cancel{2n}+1-\cancel{2n}+12=13`],
        ]}
      />
      <Box x={660} y={680} tex={T`d\mid 13`} color={AMB} size={104} t={s(4, 0.55)} glow={s(4, 0.55)} />
      <Tag x={1180} y={715} t={s(4, 0.7)} size={52} color={AMB}>no more n!</Tag>
    </>
  );
};

// ---------- sol1-which ----------
const SX0 = 680;
const SDX = 23.4;
const sx = (n: number) => SX0 + (n - 1) * SDX;
const Strip: React.FC<{ t0: number; lit: number[]; litT: number[]; out?: number }> = ({ t0, lit, litT, out }) => {
  const f = useCurrentFrame();
  const y = 440;
  const o = ease(f, t0, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {Array.from({ length: 50 }, (_, i) => i + 1).map((n) => {
          const k = lit.indexOf(n);
          const on = k >= 0 && f >= litT[k];
          return <circle key={n} cx={sx(n)} cy={y} r={on ? 13 : 7} fill={on ? OK : '#c9cfdd'} />;
        })}
        {lit.slice(1).map((n, i) => {
          const a = sx(lit[i]);
          const b = sx(n);
          const p = ease(f, litT[i + 1] - 14, 14);
          const mx = (a + b) / 2;
          return <path key={n} d={`M ${a} ${y - 20} Q ${mx} ${y - 140} ${b} ${y - 20}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" strokeDasharray="500" strokeDashoffset={500 * (1 - p)} />;
        })}
      </svg>
      {lit.map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: sx(n) - 60, top: y + 28, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: OK, opacity: ease(f, litT[i], 10) }}>{n}</div>
      ))}
      {lit.slice(1).map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: (sx(lit[i]) + sx(n)) / 2 - 70, top: y - 165, width: 140, textAlign: 'center', fontSize: 50, fontWeight: 900, color: AMB, opacity: ease(f, litT[i + 1] - 4, 10) }}>+13</div>
      ))}
      <div style={{ position: 'absolute', left: sx(1) - 30, top: y + 90, fontSize: 44, fontWeight: 800, color: C.muted }}>1</div>
      <div style={{ position: 'absolute', left: sx(50) - 20, top: y + 90, fontSize: 44, fontWeight: 800, color: C.muted }}>50</div>
    </div>
  );
};
const Sol1Which: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Left items={[[L_GAP, 0], [L_N6, 0], [L_13, 0]]} stamp={s(5, 0.3)} />
      <DBadge />
      <TS x={660} y={120} size={64} steps={[[s(0, 0.2), T`13\ \text{is prime}\ \Rightarrow\ d=13`]]} />
      <Strip t0={s(1, 0.05)} lit={[6, 19, 32, 45]} litT={[s(1, 0.35), s(1, 0.5), s(1, 0.65), s(1, 0.8)]} out={s(2, 0)} />
      <TS x={660} y={250} size={60} steps={[[s(2, 0.1), T`n=6:\ \ ${cA('6^2+3')}=39=13\times 3`]]} out={s(3, 0)} />
      <TS x={660} y={350} size={60} steps={[[s(2, 0.45), T`\phantom{n=6:\ \ }${cB('7^2+3')}=52=13\times 4`]]} out={s(3, 0)} />
      <MkAt x={1610} y={265} ok t={s(2, 0.6)} size={64} out={s(3, 0)} />
      <MkAt x={1610} y={365} ok t={s(2, 0.8)} size={64} out={s(3, 0)} />
      <TS x={660} y={240} size={72} steps={[[s(3, 0.15), T`n=6+13k`]]} />
      <TS
        x={660}
        y={375}
        size={56}
        steps={[
          [s(4, 0.08), T`${cA('n^2+3')}=36+156k+169k^2+3`],
          [s(4, 0.35), T`${cA('n^2+3')}=36+156k+169k^2+3`],
        ]}
      />
      <TS x={660} y={465} size={56} steps={[[s(4, 0.35), T`=\ 39+13(12k+13k^2)`]]} />
      <TS x={660} y={585} size={56} steps={[[s(4, 0.65), T`${cG('2n+1')}=13+26k`]]} />
      <Pill x={1440} y={480} t={s(5, 0.1)} color={OK} size={44}>multiple of 13</Pill>
      <Pill x={1440} y={600} t={s(5, 0.3)} color={OK} size={44}>multiple of 13</Pill>
    </>
  );
};

// ---------- sol1-count ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const gT = s(3, 0.72);
  return (
    <>
      <Left items={[[L_GAP, 0], [L_N6, 0], [L_13, 0]]} />
      <DBadge />
      <TS x={660} y={130} size={52} steps={[[s(0, 0.25), T`k=0\ \to\ n=6`]]} />
      <TS x={660} y={210} size={52} steps={[[s(0, 0.45), T`k=1\ \to\ n=19`]]} />
      <TS x={660} y={290} size={52} steps={[[s(0, 0.65), T`k=2\ \to\ n=32`]]} />
      <TS x={660} y={370} size={52} steps={[[s(0, 0.85), T`\vdots`]]} />
      <TS x={1200} y={250} size={52} steps={[[s(1, 0.3), T`n=994=6+13\times 76`]]} />
      <H t={s(1, 0.7)}>
        <div style={{ position: 'absolute', left: 1200, top: 335, opacity: 0.7, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap' }}>
          <Tex tex={T`\text{next: }1007>1000`} size={50} color={C.muted} />
          <Mk ok={false} size={50} />
        </div>
      </H>
      <TS x={1200} y={450} size={56} steps={[[s(2, 0.15), T`k=0,1,\ldots,76`]]} />
      <Pill x={1200} y={545} t={s(2, 0.6)} color={VIO} size={64}>77 values</Pill>
      <H t={s(3, 0.02)}>
        <ChoiceRow x={640} y={700} cw={230} size={52} glow={[2, gT]} />
      </H>
      <Chime at={s(3, 0.98)} />
      <Confetti x={1000} y={690} start={gT} seed={7} />
    </>
  );
};

// ---------- sol2-four ----------
const Sol2Four: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tag x={140} y={110} t={s(0, 0.2)} size={56} color={C.muted}>Goal: reach 13 in one step</Tag>
      <TS x={140} y={215} size={68} steps={[[s(1, 0.15), T`4${cA('(n^2+3)')}=4n^2+12`]]} />
      <TS x={140} y={325} size={68} steps={[[s(2, 0.15), T`${cG('(2n+1)')}(2n-1)=4n^2-1`]]} />
      <Tag x={1580} y={345} t={s(2, 0.45)} size={44} color={VIO}>← the gap</Tag>
      <TS x={140} y={450} size={68} steps={[[s(3, 0.1), T`4n^2+12=(4n^2-1)+13`]]} />
      <TS x={140} y={560} size={68} steps={[[s(3, 0.5), T`=\ ${cG('(2n+1)')}(2n-1)+\boxed{13}`]]} />
      <TS x={140} y={690} size={64} steps={[[s(4, 0.1), T`d\mid ${cG('\\text{gap}')}\ \Rightarrow\ d\mid\text{product}\ \Rightarrow\ d\mid 13`]]} />
    </>
  );
};

// ---------- sol2-count ----------
const Sol2Count: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const mults = [13, 26, 39, 52, 65];
  return (
    <>
      <TS x={140} y={110} size={72} steps={[[s(0, 0.45), T`${cG('2n+1')}\ \text{is odd}`]]} />
      {mults.map((m, i) => {
        const even = m % 2 === 0;
        const crossT = s(1, 0.3 + (i === 1 ? 0 : 0.15));
        const x = 140 + i * 270;
        const cr = even ? ease(f, crossT, 10) : 0;
        const gr = !even ? ease(f, s(1, 0.65), 10) : 0;
        return (
          <H key={m} t={s(1, 0.05 + i * 0.07)}>
            <div style={{ position: 'absolute', left: x, top: 225, width: 230, height: 110, boxSizing: 'border-box', background: gr > 0 ? 'rgba(33,196,93,0.18)' : C.card, border: `6px solid ${gr > 0 ? OK : cr > 0 ? RED : C.line}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, opacity: 1 - 0.5 * cr }}>
              {m}
              {cr > 0 && <div style={{ position: 'absolute', left: 20, right: 20, top: '50%', height: 8, borderRadius: 4, background: RED, transform: `scaleX(${cr})`, transformOrigin: 'left' }} />}
            </div>
          </H>
        );
      })}
      <Tag x={1500} y={245} t={s(1, 0.1)} size={64} color={C.muted}>…</Tag>
      <TS x={140} y={400} size={62} steps={[[s(2, 0.1), T`2n+1\le 2001`]]} />
      <TS x={140} y={490} size={62} steps={[[s(2, 0.5), T`13\times 153=1989\le 2001`]]} />
      <TS x={140} y={610} size={62} steps={[[s(3, 0.1), T`\text{odd numbers: }1,3,5,\ldots,153`]]} />
      <TS x={140} y={710} size={62} steps={[[s(3, 0.5), T`(153+1)\div 2=77`]]} />
      <Card x={1160} y={560} w={680} size={46} t={s(4, 0.3)} border={VIO}>
        <span style={{ color: VIO }}>Pick it when</span> the gap is 2n+1: times 4 lines everything up
      </Card>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ letter: string; value: string; t: number; out?: number; good?: boolean }> = ({ letter, value, t, out, good }) => {
  const c = good ? OK : RED;
  return (
    <H t={t} out={out}>
      <div style={{ position: 'absolute', left: 100, top: 110, display: 'flex', alignItems: 'center', gap: 22, background: good ? 'rgba(33,196,93,0.12)' : 'rgba(239,67,67,0.1)', border: `6px solid ${c}`, borderRadius: 999, padding: '4px 44px 4px 24px', fontSize: 64, fontWeight: 900 }}>
        <span style={{ background: c, color: '#fff', borderRadius: '50%', width: 76, height: 76, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</span>
        {value}
      </div>
    </H>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const gA = s(3, 0);
  const gE = s(5, 0);
  const gD = s(7, 0);
  const gC = s(8, 0);
  return (
    <>
      {/* B 76 */}
      <TrapHead letter="B" value="76" t={0} out={gA} />
      <TS x={100} y={250} size={64} steps={[[s(0, 0.25), T`\lfloor 1000\div 13\rfloor=76\ \Rightarrow\ 13,\,26,\,39,\ldots`]]} out={gA} />
      <H t={s(1, 0.1)} out={gA}>
        <div style={{ position: 'absolute', left: 100, top: 380, display: 'flex', gap: 60 }}>
          <div style={{ background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '10px 36px 14px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: RED }}>wrong list</div>
            <Tex tex={T`13,\ 26,\ 39,\ldots`} size={64} />
          </div>
          <div style={{ background: C.card, border: `6px solid ${OK}`, borderRadius: 26, padding: '10px 36px 14px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(f, s(1, 0.5), 12) }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: OK }}>right list</div>
            <Tex tex={T`6,\ 19,\ 32,\ldots`} size={64} />
          </div>
        </div>
      </H>
      <TS x={100} y={580} size={60} steps={[[s(2, 0.2), T`k=1\ldots 76\ \to\ 76\ ${cR('\\times')}`]]} out={gA} />
      <Tag x={100} y={670} t={s(2, 0.45)} out={gA} size={50} color={RED}>forgot k = 0 (n = 6)</Tag>
      {/* A 38 */}
      <TrapHead letter="A" value="38" t={gA} out={gE} />
      <TS x={100} y={250} size={62} steps={[[gA + 25, T`\text{odd multiples of }13\le 1000:`]]} out={gE} />
      <TS x={100} y={345} size={62} steps={[[s(3, 0.35), T`13,\,39,\,65,\ldots\ \to\ 38`]]} out={gE} />
      <Pill x={100} y={470} t={s(4, 0.1)} color={RED} size={56} out={gE}>n ≠ 2n+1</Pill>
      {/* E 153 */}
      <TrapHead letter="E" value="153" t={gE} out={gD} />
      <TS x={100} y={250} size={62} steps={[[gE + 25, T`2001\div 13\ \to\ 153`]]} out={gD} />
      <H t={s(5, 0.5)} out={gD}>
        <div style={{ position: 'absolute', left: 100, top: 390, display: 'flex', gap: 28 }}>
          {[13, 26, 39, 52, 65].map((m) => {
            const ev = m % 2 === 0;
            return (
              <div key={m} style={{ position: 'relative', width: 190, height: 96, boxSizing: 'border-box', background: C.card, border: `5px solid ${ev ? RED : C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ev ? 0.55 : 1 }}>
                {m}
                {ev && <div style={{ position: 'absolute', left: 18, right: 18, top: '50%', height: 7, borderRadius: 4, background: RED }} />}
              </div>
            );
          })}
        </div>
      </H>
      <Pill x={100} y={530} t={s(6, 0.1)} color={RED} size={52} out={gD}>even ≠ 2n+1</Pill>
      {/* D 78 */}
      <TrapHead letter="D" value="78" t={gD} out={gC} />
      <TS x={100} y={250} size={62} steps={[[gD + 25, T`(1000-6)\div 13\approx 76.5`]]} out={gC} />
      <TS x={100} y={355} size={62} steps={[[s(7, 0.4), T`\text{round up}\ \to\ 77`]]} out={gC} />
      <TS x={100} y={460} size={62} steps={[[s(7, 0.7), T`77+1=78\ ${cR('\\times')}`]]} out={gC} />
      {/* C 77 */}
      <TrapHead letter="C" value="77" t={gC} good />
      <TS x={100} y={250} size={66} steps={[[gC + 25, T`994=6+13\times 76`]]} />
      <TS x={100} y={360} size={66} steps={[[s(8, 0.5), T`${cOK('76+1=77')}`]]} />
      <MkAt x={640} y={375} ok t={s(8, 0.6)} size={70} />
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
          <Tex tex={T`1\le n\le 300`} size={96} />
        </div>
      </H>
      <H t={s(1, 0.1)}>
        <div style={{ position: 'absolute', left: 960, top: 340, transform: 'translateX(-50%)', background: C.card, borderRadius: 32, padding: '30px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <Tex tex={T`\gcd\big(${cA('n^2+1')},\ ${cB('(n+1)^2+1')}\big)>1\,?`} size={92} />
        </div>
      </H>
      <Tag x={960} y={600} t={s(1, 0.6)} size={56} color={C.muted} center>same idea: +3 became +1</Tag>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const gT = s(4, 0.8);
  const pts = [2, 7, 12, 17, 22];
  return (
    <>
      <TS x={100} y={110} size={64} steps={[[s(0, 0.3), T`\text{gap}=${cG('2n+1')}`]]} />
      <TS
        x={100}
        y={200}
        size={58}
        steps={[
          [s(1, 0.1), T`2(n^2+1)-n(2n+1)`],
          [s(1, 0.45), T`(\cancel{2n^2}+2)-(\cancel{2n^2}+n)`],
        ]}
      />
      <TS x={100} y={285} size={58} steps={[[s(1, 0.65), T`=\ 2-n\ \Rightarrow\ d\mid n-2`]]} />
      <TS x={100} y={385} size={58} steps={[[s(2, 0.1), T`${cG('(2n+1)')}-2(n-2)=5`]]} />
      <TS x={940} y={385} size={58} steps={[[s(2, 0.6), T`5\ \text{is prime}\ \Rightarrow\ d=5`]]} />
      <Tag x={100} y={615} t={s(3, 0.05)} out={s(4, 0)} size={50} color={OK}>check n = 2: 5 and 10 ✓</Tag>
      {pts.map((p, i) => {
        const t = s(3, 0.55 + i * 0.08);
        return (
          <H key={p} t={t}>
            <div style={{ position: 'absolute', left: 100 + i * 250, top: 500, width: 170, height: 90, boxSizing: 'border-box', background: C.card, border: `6px solid ${OK}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: OK }}>{p}</div>
            {i > 0 && <div style={{ position: 'absolute', left: 100 + i * 250 - 66, top: 515, fontSize: 36, fontWeight: 900, color: AMB }}>+5</div>}
          </H>
        );
      })}
      <Tag x={1370} y={510} t={s(3, 0.92)} size={56} color={C.muted}>…</Tag>
      <TS x={100} y={640} size={62} steps={[[s(4, 0.1), T`297=2+5\times 59`]]} />
      <TS x={100} y={735} size={62} steps={[[s(4, 0.4), T`k=0,1,\ldots,59`]]} />
      <Pill x={780} y={735} t={s(4, 0.72)} color={VIO} size={60}>60 values</Pill>
      <Chime at={s(4, 0.98)} />
      <Confetti x={1050} y={730} start={gT} seed={11} />
      <MkAt x={1230} y={740} ok t={gT} size={60} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const steps = [T`n^2+3`, T`2n+1`, T`n-6`, T`13`];
  const x = [180, 560, 940, 1320];
  const w = [260, 260, 260, 220];
  return (
    <>
      {steps.map((t, i) => {
        const p = ease(f, s(0, 0.1 + i * 0.16), 12);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x[i], top: 150, width: w[i], height: 120, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, border: `6px solid ${i === 3 ? AMB : C.line}`, borderRadius: 26, opacity: p, transform: `scale(${0.9 + 0.1 * p})`, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
              <Tex tex={t} size={68} color={i === 3 ? AMB : INK} />
            </div>
            {i < 3 && <div style={{ position: 'absolute', left: x[i] + w[i] + 24, top: 160, fontSize: 80, fontWeight: 900, color: C.muted, opacity: p }}>→</div>}
          </div>
        );
      })}
      <Card x={150} y={340} w={1620} size={50} t={s(0, 0.6)} border={GRN}>
        <span style={{ color: GRN }}>Subtract and combine</span> until a plain number is left
      </Card>
      <Card x={150} y={500} w={1620} size={50} t={s(1, 0.1)} border={VIO}>
        <span style={{ color: VIO }}>The shared factor divides it.</span> Then count.
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-rule': Sol1Rule,
  'sol1-gap': Sol1Gap,
  'sol1-knock': Sol1Knock,
  'sol1-which': Sol1Which,
  'sol1-count': Sol1Count,
  'sol2-four': Sol2Four,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: VariantQ,
  try2: Pause2,
  'variant-answer': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two tiles joined by an arc with a "?" badge, "39 · 52" underneath. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Always', <span key="t" style={{ color: OK }}>13?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', whiteSpace: 'nowrap' }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 60 }}>
          <div style={{ background: C.card, border: `7px solid ${GRN}`, borderRadius: 28, padding: '10px 28px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)', textAlign: 'center' }}>
            <Tex tex={T`n^2+3`} size={70} color={GRN} />
          </div>
          <div style={{ background: C.card, border: `7px solid ${BLU}`, borderRadius: 28, padding: '10px 28px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)', textAlign: 'center' }}>
            <Tex tex={T`(n+1)^2+3`} size={70} color={BLU} />
          </div>
        </div>
        <svg width={50} height={230} viewBox="0 0 50 230">
          <path d="M 2 45 h 22 v 140 h -22 M 24 115 h 22" fill="none" stroke={AMB} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ width: 100, height: 100, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 76, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(245,159,10,0.4)' }}>?</div>
      </div>
      <div style={{ marginTop: 44, fontSize: 60, fontWeight: 900, color: C.muted }}>39 · 52</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
