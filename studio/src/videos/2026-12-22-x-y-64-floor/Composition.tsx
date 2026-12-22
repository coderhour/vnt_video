import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-x-y-64-floor';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per term for the whole video.
const X = '#0cc281';
const Y = '#7b61ff';
const Z = '#f59e0b';
const GREY = '#b4bac8';

const cl = (c: string, s: string) => `{\\color{${c}}${s}}`;
const cx = (s: string) => cl(X, s);
const cy = (s: string) => cl(Y, s);
const cz = (s: string) => cl(Z, s);
const ZT = '\\dfrac{64}{xy^2}';
const bx = (s: string) => `{\\color{${C.red}}\\cancel{${s}}}`; // red strike over a (coloured) term

const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- building blocks ----------
type Part = { tex?: string; node?: React.ReactNode; start: number; color?: string; out?: number };

/** A row of parts that fade in one after another (they keep their slot, so the row never shifts). */
const Rw: React.FC<{ y: number; parts: Part[]; x?: number; w?: number; size?: number; align?: 'center' | 'left'; gap?: number; out?: number }> = ({
  y, parts, x = 0, w = 1920, size = 56, align = 'center', gap = 18, out,
}) => {
  const f = useCurrentFrame();
  const ro = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (ro <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: ro }}>
      {parts.map((p, i) => {
        const s = fadeUp(f, p.start);
        const o = (s.opacity as number) * (p.out === undefined ? 1 : 1 - ease(f, p.out, 10));
        return (
          <div key={i} style={{ ...s, opacity: o, display: 'flex', alignItems: 'center' }}>
            {p.tex !== undefined && <Tex tex={p.tex} size={size} color={p.color} />}
            {p.node}
          </div>
        );
      })}
    </div>
  );
};

const Eq: React.FC<{ y: number; tex: string; start: number; size?: number; x?: number; w?: number; align?: 'center' | 'left'; color?: string; out?: number }> = ({ y, tex, start, size = 56, x, w, align, color, out }) => (
  <Rw y={y} x={x} w={w} align={align} size={size} parts={[{ tex, start, color }]} out={out} />
);

const Pill: React.FC<{ y: number; start: number; color: string; children: React.ReactNode; x?: number; w?: number; size?: number; out?: number; align?: 'center' | 'left'; textColor?: string }> = ({
  y, start, color, children, x = 0, w = 1920, size = 46, out, align = 'center', textColor = '#fff',
}) => (
  <Rw y={y} x={x} w={w} align={align} out={out} parts={[{ start, node: <div style={{ background: color, color: textColor, borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10 }}>{children}</div> }]} />
);

const Stamp: React.FC<{ text: string; color: string; size?: number; rot?: number }> = ({ text, color, size = 46, rot = -6 }) => (
  <div style={{ border: `7px solid ${color}`, color, borderRadius: 18, padding: '2px 22px', fontSize: size, fontWeight: 900, transform: `rotate(${rot}deg)`, background: 'rgba(255,255,255,0.85)' }}>{text}</div>
);

const Cross: React.FC<{ s?: number }> = ({ s = 56 }) => (
  <svg width={s} height={s} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={C.red} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
  </svg>
);
const Tick: React.FC<{ s?: number }> = ({ s = 56 }) => (
  <svg width={s} height={s} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={C.green} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Snow: React.FC<{ s?: number; color?: string }> = ({ s = 52, color = '#4aa3df' }) => (
  <svg width={s} height={s} viewBox="-30 -30 60 60">
    {[0, 60, 120].map((a) => <line key={a} x1={0} y1={-26} x2={0} y2={26} stroke={color} strokeWidth={6} strokeLinecap="round" transform={`rotate(${a})`} />)}
  </svg>
);

/** The expression card, drawn as three separate pieces so each can carry a note or a highlight. */
const ExprCard: React.FC<{
  y?: number; size?: number; yGrey?: boolean; yNote?: React.ReactNode; hiY?: number; markFrom?: number; fade?: number; out?: number; dx?: number;
}> = ({ y = 70, size = 72, yGrey = false, yNote, hiY = 0, markFrom, fade, out, dx = 0 }) => {
  const f = useCurrentFrame();
  const o = (fade === undefined ? 1 : ease(f, fade, 12)) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  const mp = markFrom === undefined ? 0 : ease(f, markFrom, 22);
  const yc = yGrey ? GREY : Y;
  return (
    <div style={{ position: 'absolute', left: dx, width: 1920, top: y, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 22, padding: '6px 40px', background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
        {mp > 0 && <div style={{ position: 'absolute', left: 0, bottom: 4, height: 16, width: `${mp * 100}%`, background: C.primarySoft, borderRadius: 8 }} />}
        <Tex tex={cx('x')} size={size} />
        <Tex tex="+" size={size} />
        <div style={{ position: 'relative', opacity: yGrey ? 0.9 : 1 }}>
          <Tex tex={cl(yc, 'y')} size={size} />
          {yNote}
        </div>
        <Tex tex="+" size={size} />
        <div style={{ background: hiY > 0 ? `rgba(245,159,10,${0.2 * hiY})` : undefined, borderRadius: 14 }}>
          <Tex tex={cz(ZT)} size={size} />
        </div>
      </div>
    </div>
  );
};

const FrozenNote: React.FC<{ start: number; out?: number }> = ({ start, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return (
    <div style={{ position: 'absolute', left: -50, top: '100%', marginTop: 0, display: 'flex', alignItems: 'center', gap: 8, ...s, opacity: o, background: '#e8f3fb', borderRadius: 999, padding: '2px 18px', fontSize: 40, fontWeight: 900, color: '#2b86c5' }}>
      <Snow s={40} />
      frozen
    </div>
  );
};

const CH = ['6', '7', '8', '9', '12'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; hi?: number; hs?: number; size?: number; dx?: number }> = ({ y, start, hi, hs = 0, size = 64, dx = 0 }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  return (
    <div style={{ position: 'absolute', left: dx, width: 1920, top: y, display: 'flex', justifyContent: 'center', gap: 22 }}>
      {CH.map((c, i) => {
        const on = i === hi ? p : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? C.green : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 20, padding: '8px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Card: React.FC<{ y: number; start: number; children: React.ReactNode; size?: number; border?: string; x?: number; w?: number; out?: number }> = ({ y, start, children, size = 52, border, x = 160, w = 1600, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, textAlign: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const T = (s: string, size = 56) => <Tex tex={s} size={size} />;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ar = pulse(f, c(1, 0.4), c(1, 0.7));
  return (
    <>
      <ExprCard />
      <Rw y={320} size={76} gap={26} parts={[
        { tex: `${cx('4')}+${cy('4')}+${cz('\\dfrac{64}{4\\cdot16}')}=`, start: c(0, 0.2) },
        { tex: `${cx('4')}+${cy('4')}+${cz('1')}=`, start: c(0, 0.55) },
        { node: <div style={{ background: '#e4e7ef', color: C.ink, borderRadius: 24, padding: '2px 30px', fontSize: 84, fontWeight: 900 }}>9</div>, start: c(0, 0.82) },
      ]} />
      <div style={{ position: 'absolute', left: 1490, top: 470, width: 400, display: 'flex', alignItems: 'center', gap: 16, ...fadeUp(f, c(1, 0.15)) }}>
        <svg width={80} height={130} viewBox="0 0 90 150">
          <path d="M45 6 L45 112 M14 82 L45 120 L76 82" stroke={C.red} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.red }}>lower?</div>
      </div>
      <div style={{ position: 'absolute', left: 1334, top: 610, width: 400, textAlign: 'center', fontSize: 190, fontWeight: 900, color: Y, lineHeight: 1, transform: `scale(${1 + 0.1 * ar})`, ...fadeUp(f, c(1, 0.3)) }}>?</div>
      <Pill y={650} x={160} w={1000} start={c(1, 0.55)} color={C.primary} size={64}>Guess first!</Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const hi = pulse(f, c(1, 0.2), c(1, 0.9));
  return (
    <>
      <ExprCard hiY={hi} />
      <Card y={310} start={6} size={54}>x and y are positive real numbers.</Card>
      <Card y={430} start={c(1, 0.05)} size={54}>
        What is the smallest possible value of {T(cx('x') + '+' + cy('y') + '+' + cz(ZT), 54)} ?
      </Card>
      <ChoiceRow y={650} start={(i) => c(2, 0.04 + i * 0.17)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <ExprCard markFrom={c(1, 0.15)} />
      <Pill y={340} x={0} w={640} start={c(0, 0.12)} color={X} size={60}>{T('x>0', 60)}</Pill>
      <Pill y={340} x={640} w={640} start={c(0, 0.3)} color={Y} size={60}>{T('y>0', 60)}</Pill>
      <Pill y={340} x={1180} w={740} start={c(0, 0.5)} color="#4b5878" size={52}>not just whole numbers</Pill>
      <div style={{ position: 'absolute', left: 1180, width: 740, top: 440, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, ...fadeUp(f, c(0, 0.75)) }}>like 2.5 or 0.3</div>
      <Pill y={600} start={c(1, 0.3)} color={C.red} size={72}>make it as SMALL as possible</Pill>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <ExprCard />
    <ChoiceRow y={300} start={(i) => 8 + i * 5} />
    <Countdown scene={scene} seconds={5} x={960} y={660} tick={TICK} />
  </>
);

const RULE = 't+\\dfrac kt\\ge2\\sqrt k';
const RuleBox: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 52 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `7px solid ${C.violet}`, background: C.card, borderRadius: 22, padding: '4px 26px', ...s }}>
      <Tex tex={RULE} size={size} />
    </div>
  );
};

const Tool: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Pill y={150} x={60} w={850} start={c(0, 0.2)} color={Y} size={56}>{T('\\text{product}=16', 56)}</Pill>
      <Rw y={270} x={90} w={850} align="left" size={60} parts={[{ tex: '1\\times16\\to1+16=17', start: c(1, 0.05) }]} />
      <Rw y={380} x={90} w={850} align="left" size={60} parts={[{ tex: '2\\times8\\to2+8=10', start: c(1, 0.37) }]} />
      <Rw y={490} x={90} w={850} align="left" size={60} parts={[{ tex: '4\\times4\\to4+4=8', start: c(1, 0.68), color: C.green }]} />
      <Pill y={630} x={40} w={900} start={c(2, 0.2)} color={C.primary} size={40}>fixed product → smallest sum when EQUAL</Pill>
      <Eq y={140} x={960} w={920} size={54} start={c(3, 0.3)} tex={'t\\cdot\\dfrac{k}{t}=k'} />
      <Eq y={275} x={960} w={920} size={52} start={c(4, 0.2)} tex={'\\left(\\sqrt t-\\sqrt{\\dfrac kt}\\right)^2'} />
      <Rw y={485} x={960} w={920} size={54} align="left" gap={30} parts={[
        { tex: '=t-2\\sqrt k+\\dfrac kt', start: c(5, 0.25) },
        { tex: '\\ge0', start: c(6, 0.1), color: C.red },
      ]} />
      <Eq y={648} x={960} w={920} size={46} start={c(5, 0.6)} color="#8a91a0" tex={'\\text{middle: }2\\sqrt t\\cdot\\sqrt{k/t}=2\\sqrt k'} />
      <RuleBox x={1060} y={730} start={c(6, 0.5)} size={52} />
      <Rw y={730} x={60} w={880} size={50} align="left" parts={[{ tex: '=\\ \\text{only when}\\ t=\\dfrac kt', start: c(7, 0.3), color: C.primary }]} />
    </>
  );
};

const Freeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const grey = f < c(6, 0.3);
  const cancelled = f >= c(1, 0.45);
  const prodTex = cancelled
    ? `${bx(cx('x'))}\\cdot\\dfrac{64}{${bx(cx('x'))}${cy('y^2')}}`
    : `${cx('x')}\\cdot\\dfrac{64}{${cx('x')}${cy('y^2')}}`;
  return (
    <>
      <ExprCard yGrey={grey} yNote={<FrozenNote start={c(0, 0.15)} out={c(6, 0.3)} />} />
      <RuleBox x={1360} y={100} start={c(2, 0.4)} size={46} />
      <Rw y={345} size={52} gap={22} parts={[
        { tex: prodTex, start: c(1, 0.1), color: C.ink },
        { tex: '=\\dfrac{64}{y^2}', start: c(1, 0.6) },
      ]} />
      <div style={{ position: 'absolute', left: 1330, top: 375, ...fadeUp(f, c(2, 0.25)) }}>
        <div style={{ background: '#e8f3fb', color: '#2b86c5', borderRadius: 999, padding: '6px 26px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>fixed (y frozen)</div>
      </div>
      <Rw y={500} size={52} gap={40} parts={[
        { tex: `${cx('x')}+${cz(ZT)}\\ge2\\sqrt{\\dfrac{64}{y^2}}`, start: c(3, 0.3) },
        { tex: '=2\\cdot\\dfrac8y=\\dfrac{16}{y}', start: c(4, 0.2) },
      ]} />
      <Eq y={675} size={52} start={c(5, 0.25)} out={c(6, 0.1)} tex={`${cx('x')}=${cz(ZT)}\\Rightarrow x^2=\\dfrac{64}{y^2}\\Rightarrow x=\\dfrac8y`} />
      <Eq y={675} size={52} start={c(6, 0.3)} tex={`${cx('x')}+${cy('y')}+${cz(ZT)}\\ge${cy('y')}+${cy('\\dfrac{16}{y}')}`} />
    </>
  );
};

const Balance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ge = f >= c(4, 0.05);
  return (
    <>
      <ExprCard y={110} dx={-360} yGrey={f < c(0, 0.15)} />
      <ChoiceRow y={125} dx={540} start={() => -30} hi={ge ? 2 : undefined} hs={c(4, 0.62)} size={48} />
      <Rw y={310} x={40} w={900} size={52} gap={24} parts={[
        { tex: `${cy('y')}\\cdot${cy('\\dfrac{16}{y}')}=16`, start: c(0, 0.3) },
        { node: <Stamp text="fixed again!" color={C.primary} size={40} rot={-4} />, start: c(0, 0.7) },
      ]} />
      <Eq y={310} x={960} w={920} size={52} start={c(1, 0.25)} tex={`${cy('y')}+${cy('\\dfrac{16}{y}')}\\ge2\\sqrt{16}=8`} />
      <Rw y={470} size={54} gap={50} parts={[
        { tex: `${cy('y')}=${cy('\\dfrac{16}{y}')}\\Rightarrow y=4`, start: c(2, 0.2) },
        { tex: `${cx('x')}=\\dfrac84=2`, start: c(2, 0.62) },
      ]} />
      <Rw y={630} size={54} gap={30} parts={[
        { tex: `${cx('2')}+${cy('4')}+${cz('\\dfrac{64}{32}')}=${cx('2')}+${cy('4')}+${cz('2')}`, start: c(3, 0.35) },
        { tex: '=8', start: c(4, 0.05), color: C.green },
        { node: <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 72, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>C · 8</div>, start: c(4, 0.55) },
      ]} />
      <Chime start={c(4, 0.88)} />
    </>
  );
};

const Pillbox: React.FC<{ tex: string; color: string; size?: number; w?: number }> = ({ tex, color, size = 60, w }) => (
  <div style={{ border: `6px solid ${color}`, background: `${color}22`, borderRadius: 22, padding: '8px 26px', minWidth: w, display: 'flex', justifyContent: 'center' }}>
    <Tex tex={tex} size={size} />
  </div>
);

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const sp = ease(f, c(4, 0.35), 16);
  const hl = pulse(f, c(3, 0.2), c(3, 0.45)) + pulse(f, c(3, 0.55), c(3, 0.8));
  const yCell = (tex: string, w: number, o: number) => (
    <div style={{ width: w * o, opacity: o, overflow: 'hidden', display: 'flex', justifyContent: 'center' }}>
      <Pillbox tex={tex} color={Y} />
    </div>
  );
  return (
    <>
      <Pill y={140} start={c(0, 0.2)} color={Y} size={56}>AM-GM, 4 numbers</Pill>
      <Eq y={255} size={52} start={c(1, 0.25)} out={c(4, 0)} tex={'\\dfrac{a+b+c+d}{4}\\ge\\sqrt[4]{abcd}'} />
      <Rw y={450} size={56} gap={40} out={c(3, 0)} parts={[
        { tex: `${cx('x')}\\cdot${cy('y')}\\cdot${cz(ZT)}=\\dfrac{64}{y}`, start: c(2, 0.3) },
        { node: <Stamp text="not fixed" color={C.red} />, start: c(2, 0.7) },
      ]} />
      {/* L3: two y slots on top, one filled; the y^2 pulses */}
      <Rw y={410} size={62} gap={34} out={c(4, 0.1)} parts={[
        { node: <div style={{ display: 'flex', gap: 16 }}><Pillbox tex={cy('y')} color={Y} size={64} /><div style={{ border: `6px dashed ${Y}`, borderRadius: 22, width: 90, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: Y }}>?</div></div>, start: c(3, 0.45) },
      ]} />
      <Rw y={550} size={62} out={c(4, 0.1)} parts={[
        { tex: `${cz('\\dfrac{64}{' + cx('x') + (hl > 0.3 ? `\\colorbox{#ffe9a8}{$${cy('y^2')}$}` : cy('y^2')) + '}')}`, start: c(3, 0.2) },
      ]} />
      {/* L4: the y pill splits */}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 250, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, ...fadeUp(f, c(4, 0.1)) }}>
        <Pillbox tex={cx('x')} color={X} />
        <Tex tex="+" size={60} />
        <Pillbox tex={cy(sp < 0.5 ? 'y' : '\\dfrac y2')} color={Y} />
        {sp > 0.01 && <><div style={{ width: 70 * sp, overflow: 'hidden', opacity: sp, display: 'flex', justifyContent: 'center' }}><Tex tex="+" size={60} /></div>{yCell('\\dfrac y2', 130, sp)}</>}
        <Tex tex="+" size={60} />
        <Pillbox tex={cz(ZT)} color={Z} />
      </div>
      <Rw y={440} size={52} parts={[{ tex: `${cx('x')}\\cdot${cy('\\dfrac y2')}\\cdot${cy('\\dfrac y2')}\\cdot${cz(ZT)}`, start: c(5, 0.1) }]} />
      <Rw y={600} size={52} gap={34} parts={[
        { tex: `=\\dfrac{64\\,${bx('x')}\\,${bx('y^2')}}{4\\,${bx('x')}\\,${bx('y^2')}}`, start: c(5, 0.55) },
        { tex: '=\\dfrac{64}{4}=16', start: c(6, 0.1) },
        { node: <Stamp text="constant" color={C.green} rot={-5} />, start: c(6, 0.5) },
      ]} />
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const terms: [string, string][] = [['x', X], ['\\dfrac y2', Y], ['\\dfrac y2', Y], [ZT, Z]];
  return (
    <>
      <Eq y={105} size={52} start={c(0, 0.15)} tex={`${cx('x')}+${cy('\\dfrac y2')}+${cy('\\dfrac y2')}+${cz(ZT)}\\ge4\\sqrt[4]{16}=4\\cdot2=8`} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 265, display: 'flex', justifyContent: 'center', gap: 30 }}>
        {terms.map(([t, col], i) => (
          <div key={i} style={{ ...fadeUp(f, c(1, 0.08 + i * 0.2)), border: `6px solid ${col}`, background: `${col}22`, borderRadius: 24, padding: '10px 26px', minWidth: 270, display: 'flex', justifyContent: 'center' }}>
            <Tex tex={`${cl(col, t)}=2`} size={58} />
          </div>
        ))}
      </div>
      <Eq y={470} size={52} start={c(2, 0.12)} tex={`${cy('\\dfrac y2')}=2\\Rightarrow ${cy('y')}=4`} />
      <Rw y={605} x={0} w={1000} size={52} gap={30} parts={[
        { tex: `${cz('\\dfrac{64}{2\\cdot16}')}=\\dfrac{64}{32}=2`, start: c(2, 0.45) },
        { node: <Tick />, start: c(2, 0.8) },
      ]} />
      <Pill y={650} x={1020} w={880} start={c(3, 0.5)} color={C.primary} size={38}>split terms to make the product constant</Pill>
    </>
  );
};

const TrapCard: React.FC<{ from: number; to: number; letter: string; value: string; h?: number; children: React.ReactNode }> = ({ from, to, letter, value, h = 640, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12) * (1 - ease(f, to, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 160, top: 130, width: 1600, height: h, boxSizing: 'border-box', background: C.card, border: `8px solid ${C.red}`, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o }}>
      <div style={{ position: 'absolute', left: 36, top: 24, background: C.red, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 58, fontWeight: 900 }}>
        <span style={{ opacity: 0.8, fontSize: 40, marginRight: 12 }}>{letter}</span>{value}
      </div>
      {children}
    </div>
  );
};

const NumberLine: React.FC<{ start: number; c: (i: number, t?: number) => number }> = ({ start, c }) => {
  const f = useCurrentFrame();
  const px = (n: number) => 170 + (n - 5) * 157;
  const wall = ease(f, c(7, 0.35), 12);
  const reds = ease(f, c(7, 0.08), 10);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, ...fadeUp(f, start) }} width={1600} height={640} viewBox="0 0 1600 640">
      <rect x={px(5)} y={290} width={px(8) - px(5)} height={110} fill={C.red} opacity={0.08 * wall} />
      <line x1={px(5) - 20} y1={345} x2={px(13) + 20} y2={345} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      {[5, 6, 7, 8, 9, 10, 11, 12, 13].map((n) => (
        <g key={n}>
          <line x1={px(n)} y1={330} x2={px(n)} y2={360} stroke={C.ink} strokeWidth={6} />
          <text x={px(n)} y={425} fontSize={48} fontWeight={800} fill={n === 8 ? C.green : C.ink} fontFamily={NUNITO} textAnchor="middle">{n}</text>
        </g>
      ))}
      <rect x={px(8) - 12} y={250 - 20 * wall} width={24} height={190 * wall} rx={8} fill={C.green} />
      {[6, 7].map((n) => (
        <g key={n} opacity={reds}>
          <circle cx={px(n)} cy={345} r={26} fill={C.red} />
          <text x={px(n)} y={265} fontSize={52} fontWeight={900} fill={C.red} fontFamily={NUNITO} textAnchor="middle">{n === 6 ? 'A' : 'B'}</text>
        </g>
      ))}
      <g opacity={ease(f, c(7, 0.6), 12)}>
        <rect x={500} y={500} width={600} height={90} rx={45} fill={C.green} />
        <text x={800} y={547} fontSize={52} fontWeight={900} fill="#fff" fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">nothing below 8</text>
      </g>
    </svg>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const eOut = c(3, 0), dOut = c(5, 0), aOut = c(7, 0);
  return (
    <>
      <TrapCard from={4} to={eOut} letter="E" value="12" h={680}>
        <Rw y={150} x={0} w={1600} size={64} gap={30} parts={[
          { tex: '3\\sqrt[3]{64}=3\\cdot4=12', start: c(0, 0.35) },
          { node: <Cross />, start: c(0, 0.75) },
        ]} />
        <Rw y={300} x={0} w={1600} size={60} gap={34} parts={[
          { tex: `${cx('x')}\\cdot${cy('y')}\\cdot${cz(ZT)}=\\dfrac{64}{y}`, start: c(1, 0.2) },
          { node: <Stamp text="changes with y" color={C.red} size={44} />, start: c(1, 0.6) },
        ]} />
        <Rw y={490} x={0} w={1600} size={60} gap={34} parts={[
          { tex: `${cx('2')}+${cy('2')}+${cz('\\dfrac{64}{8}')}=${cx('2')}+${cy('2')}+${cz('8')}=12`, start: c(2, 0.2) },
          { tex: '8<12', start: c(2, 0.65), color: C.red },
        ]} />
      </TrapCard>
      <TrapCard from={eOut + 4} to={dOut} letter="D" value="9" h={520}>
        <Rw y={170} x={0} w={1600} size={68} parts={[{ tex: `${cx('4')}+${cy('4')}+${cz('1')}=9`, start: c(3, 0.3) }]} />
        <Rw y={330} x={0} w={1600} size={58} gap={30} parts={[
          { tex: 'x=y', start: c(4, 0.1), color: C.red },
          { node: <Cross s={52} />, start: c(4, 0.25) },
          { tex: '\\text{best: }x=2,\\ y=4\\ (y=2x)', start: c(4, 0.5) },
        ]} />
      </TrapCard>
      <TrapCard from={dOut + 4} to={aOut} letter="A" value="6" h={520}>
        <Rw y={170} x={0} w={1600} size={68} parts={[{ tex: `${cx('2')}+${cy('2')}+${cz('2')}=6\\ ?`, start: c(5, 0.35) }]} />
        <Rw y={330} x={0} w={1600} size={58} gap={30} parts={[
          { tex: `x=2,\\ y=2\\Rightarrow${cz('\\dfrac{64}{2\\cdot4}')}=8`, start: c(6, 0.2) },
          { node: <Cross s={52} />, start: c(6, 0.6) },
        ]} />
      </TrapCard>
      <TrapCard from={aOut + 4} to={99999} letter="A · B" value="6, 7" h={640}>
        <NumberLine start={aOut + 8} c={c} />
      </TrapCard>
    </>
  );
};

const VX = X, VY = Y;
const VEXPR = (hi: boolean) => `${cl(VX, 'a')}+${cl(VY, 'b')}+${cz('\\dfrac{4}{' + (hi ? '\\colorbox{#ffe9a8}{$a^2$}' : 'a^2') + 'b}')}`;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card y={100} start={6} size={52} border={Y} w={1200} x={360}>
        <Tex tex={VEXPR(f >= c(1, 0.3))} size={84} />
      </Card>
      <Pill y={440} x={360} w={600} start={c(0, 0.35)} color={X} size={56}>{T('a>0', 56)}</Pill>
      <Pill y={440} x={960} w={600} start={c(0, 0.5)} color={Y} size={56}>{T('b>0', 56)}</Pill>
      <Pill y={580} start={c(1, 0.35)} color={C.red} size={64}>which letter is squared ?</Pill>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card y={100} start={6} size={52} border={Y} w={1200} x={360}>
      <Tex tex={VEXPR(false)} size={84} />
    </Card>
    <Countdown scene={scene} seconds={5} x={960} y={650} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cancelled = f >= c(1, 0.62);
  const a2b = (k: string) => (cancelled ? bx(k) : k);
  const prod = `\\dfrac a2\\cdot\\dfrac a2\\cdot b\\cdot\\dfrac4{a^2b}`;
  return (
    <>
      <Eq y={90} size={52} start={c(0, 0.25)} tex={`${cl(VX, '\\dfrac a2')}+${cl(VX, '\\dfrac a2')}+${cl(VY, 'b')}+${cz('\\dfrac{4}{a^2b}')}`} />
      <Rw y={260} size={52} parts={[
        { tex: `${prod}=\\dfrac{4\\,${a2b('a^2b')}}{4\\,${a2b('a^2b')}}`, start: c(1, 0.2) },
        { tex: '=1', start: c(1, 0.82) },
      ]} />
      <Eq y={415} size={52} start={c(2, 0.3)} tex={'\\ge4\\sqrt[4]{1}=4'} />
      <Rw y={520} size={52} gap={40} parts={[
        { tex: `${cl(VX, '\\dfrac a2')}=1`, start: c(3, 0.15) },
        { tex: `${cl(VY, 'b')}=1`, start: c(3, 0.35) },
        { tex: `${cz('\\dfrac{4}{a^2b}')}=1`, start: c(3, 0.5) },
        { tex: '\\Rightarrow a=2,\\ b=1', start: c(3, 0.75) },
      ]} />
      <Rw y={675} size={54} gap={36} parts={[
        { tex: `${cl(VX, '2')}+${cl(VY, '1')}+${cz('\\dfrac44')}=4`, start: c(4, 0.3) },
        { node: <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 76, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>4</div>, start: c(4, 0.7) },
      ]} />
      <Chime start={c(4, 0.9)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card y={150} start={c(0, 0.15)} size={58} border={C.primary}>
        Smallest sum? Make the <span style={{ color: Y, fontWeight: 900 }}>PRODUCT</span> of the parts a constant.
      </Card>
      <Card y={410} start={c(1, 0.1)} size={54} border={Y}>Split a term into equal pieces; check every piece can be equal.</Card>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 650, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, ...fadeUp(f, c(1, 0.55)) }}>
        <Pillbox tex={cy('y')} color={Y} size={66} />
        <Tex tex="\to" size={66} />
        <Pillbox tex={cy('\\dfrac y2')} color={Y} size={66} />
        <Tex tex="+" size={66} />
        <Pillbox tex={cy('\\dfrac y2')} color={Y} size={66} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-tool': Tool,
  'sol1-freeze': Freeze,
  'sol1-balance': Balance,
  'sol2-split': Split,
  'sol2-finish': Finish,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Beat 9?" + the three-colour expression and 4 + 4 + 1 = 9 (9 circled). No 8, no (2, 4), no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Beat', <span style={{ color: C.red }}>9?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
      <Tex tex={`${cx('x')}+${cy('y')}+${cz(ZT)}`} size={84} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 24 }}>
        <Tex tex={`${cx('4')}+${cy('4')}+${cz('1')}=`} size={80} />
        <div style={{ border: `9px solid ${C.red}`, borderRadius: '50%', width: 112, height: 112, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: C.red }}>9</div>
      </div>
      <svg width={90} height={110} viewBox="0 0 90 110">
        <path d="M45 6 L45 80 M14 56 L45 92 L76 56" stroke={C.red} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </ThumbFrame>
);
