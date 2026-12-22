import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-22-fifth-powers-sum-33';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const SHADOW = '0 8px 30px rgba(30,40,80,0.07)';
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
const TxH: React.FC<{ x: number; y: number; tex: string; t: number; out?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, t, out, size = 64, color = INK, center }) => (
  <H t={t} out={out}>
    <Tx x={x} y={y} tex={tex} size={size} color={color} center={center} />
  </H>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 52, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
const Chip: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = OK, size = 80, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, background: color, color: '#fff', borderRadius: 999, padding: '8px 52px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(30,40,80,0.18)' }}>{children}</div>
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
const MkAt: React.FC<{ x: number; y: number; ok: boolean; t: number; size?: number }> = ({ x, y, ok, t, size }) => {
  const f = useCurrentFrame();
  const p = Math.max(0, pop(f, t));
  return f < t ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})` }}>
      <Mk ok={ok} size={size} />
    </div>
  );
};
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; t: number; out?: number; color?: string }> = ({ x1, y1, x2, y2, t, out, color = VIO }) => {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = (d: number) => x2 - Math.cos(ang) * 26 + Math.cos(ang + Math.PI / 2) * d;
  const hy = (d: number) => y2 - Math.sin(ang) * 26 + Math.sin(ang + Math.PI / 2) * d;
  return (
    <H t={t} out={out}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M${x1} ${y1} L${x2 - Math.cos(ang) * 12} ${y2 - Math.sin(ang) * 12}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={`M${x2} ${y2} L${hx(14)} ${hy(14)} L${hx(-14)} ${hy(-14)} Z`} fill={color} />
      </svg>
    </H>
  );
};

// ---------- the equation card ----------
type Hi = [number, number?];
const hiA = (f: number, h?: Hi) => (h ? ease(f, h[0], 12) * (h[1] === undefined ? 1 : fadeTo(f, h[1], 0, 10)) : 0);
const EqRow: React.FC<{ tex: string; size: number; color?: string; hi?: Hi; t?: number }> = ({ tex, size, color = INK, hi, t = -30 }) => {
  const f = useCurrentFrame();
  const h = hiA(f, hi);
  const q = ease(f, t, 12);
  return (
    <div style={{ opacity: q, transform: `translateY(${(1 - q) * 14}px)`, background: h > 0 ? `rgba(12,194,129,${0.16 * h})` : undefined, borderRadius: 18, padding: '2px 22px', margin: '4px 0', whiteSpace: 'nowrap', textAlign: 'center', lineHeight: 1.15 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const EqCard: React.FC<{ r1?: string; r2?: string; x: number; y: number; w: number; size?: number; hi1?: Hi; hi2?: Hi; t2?: number; t3?: number; border?: string; header?: boolean; goal?: boolean }> = ({ x, y, w, size = 96, hi1, hi2, t2 = -30, t3 = -30, border, header, goal = true, r1 = 'x+y=3', r2 = 'x^5+y^5=33' }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 32, padding: '18px 24px', boxShadow: SHADOW }}>
    {header && <div style={{ textAlign: 'center', fontSize: 44, fontWeight: 900, color: VIO, marginBottom: 6 }}>AMC 10-style</div>}
    <EqRow tex={r1} size={size} hi={hi1} />
    <EqRow tex={r2} size={size} hi={hi2} t={t2} />
    {goal && <EqRow tex="x^2+y^2=\,?" size={size} color={GRN} t={t3} />}
  </div>
);

// ---------- choices ----------
const CH = ['−5', '0', '5', '7', '9'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; hiC?: number }> = ({ x, y, size = 60, start = () => -30, hiC }) => {
  const f = useCurrentFrame();
  const w = size * 3.4;
  const gap = size * 0.5;
  const hl = hiC !== undefined ? ease(f, hiC, 12) : 0;
  return (
    <div>
      {CH.map((c, i) => {
        const on = i === 2 ? hl : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'absolute', left: x + i * (w + gap), top: y, width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: on > 0 ? `rgba(33,196,93,${0.2 + 0.5 * on})` : C.card, border: on > 0 ? `4px solid ${OK}` : '4px solid transparent', borderRadius: size * 0.4, padding: `${size * 0.18}px 0`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
          </div>
        );
      })}
    </div>
  );
};
const choiceX = (size: number) => (1920 - (5 * size * 3.4 + 4 * size * 0.5)) / 2;

// ---------- the power-sum ladder (right panel) ----------
const LX = 880;
const LY = [90, 225, 360, 495];
const LTEX = ['x^2+y^2=9-2p', 'x^3+y^3=27-9p', 'x^5+y^5=(9-2p)(27-9p)-3p^2', 'x^5+y^5=243-135p+15p^2'];
const Ladder: React.FC<{ ts: number[]; star?: number }> = ({ ts, star }) => {
  const f = useCurrentFrame();
  return (
    <>
      {ts.map((t, i) => {
        const q = ease(f, t, 12);
        if (q <= 0) return null;
        const flash = pulse(f, t, 30);
        return (
          <div key={i} style={{ position: 'absolute', left: LX, top: LY[i], opacity: q, transform: `translateX(${(1 - q) * 20}px)`, whiteSpace: 'nowrap', background: `rgba(12,194,129,${0.1 + 0.12 * flash})`, borderRadius: 18, padding: '4px 20px' }}>
            <Tex tex={LTEX[i]} size={48} />
          </div>
        );
      })}
      {star !== undefined && (
        <Tag x={LX + 540} y={LY[0] + 4} t={star} size={52} color={VIO}>
          ★ target
        </Tag>
      )}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const st = ease(f, s(0, 0.55), 12);
  return (
    <>
      <EqCard x={300} y={110} w={780} size={100} />
      <H t={s(0, 0.2)}>
        <div style={{ position: 'absolute', left: 1210, top: 372, background: RED, color: '#fff', borderRadius: 999, padding: '4px 48px', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(30,40,80,0.18)' }}>
          −5
          <span style={{ marginLeft: 18, opacity: st, color: '#fff' }}>✗</span>
        </div>
      </H>
      <Tag x={1420} y={505} t={s(0, 0.6)} size={60} color={RED} center>
        trap
      </Tag>
      <H t={s(1, 0.1)}>
        <Tx x={1420} y={650} tex="p^2-9p+14=0" size={56} center color={C.muted} />
      </H>
      <Arrow x1={1420} y1={640} x2={1420} y2={575} t={s(1, 0.25)} color={RED} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={0}>
        <div style={{ position: 'absolute', left: 260, top: 90, width: 1400, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '14px 40px', boxShadow: SHADOW, textAlign: 'center' }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: VIO }}>AMC 10-style</div>
          <div style={{ fontSize: 50, fontWeight: 800, margin: '6px 0' }}>Real numbers <i>x</i> and <i>y</i> satisfy</div>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 60, whiteSpace: 'nowrap' }}>
            <Mark on={s(1, 0.5)}>
              <Tex tex="x+y=3" size={84} />
            </Mark>
            <Mark on={s(2, 0.05)}>
              <Tex tex="x^5+y^5=33" size={84} />
            </Mark>
          </div>
          <div style={{ marginTop: 14, opacity: ease(useCurrentFrame(), s(2, 0.55), 12) }}>
            <Tex tex="x^2+y^2=\,?" size={96} color={GRN} />
          </div>
        </div>
      </H>
      <ChoiceRow x={choiceX(64)} y={680} size={64} start={(i) => s(3, 0.12 + i * 0.17)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const box = (x: number, tex: string, t: number) => (
    <H t={t}>
      <div style={{ position: 'absolute', left: x, top: 130, width: 300, height: 150, boxSizing: 'border-box', border: `6px solid ${GRN}`, background: C.card, borderRadius: 28, boxShadow: SHADOW, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex={tex} size={96} />
      </div>
    </H>
  );
  return (
    <>
      {box(500, 'x', s(0, 0.12))}
      {box(1120, 'y', s(0, 0.2))}
      <H t={s(0, 0.35)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d="M520 300 Q520 340 600 340 H1120 Q1200 340 1200 300" stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" />
        </svg>
        <Tx x={960} y={360} tex="=\,3" size={84} center color={VIO} />
      </H>
      <TxH x={960} y={500} tex="\text{fifth powers}\ \to\ 33" t={s(0, 0.62)} size={72} center />
      <H t={s(1, 0.05)}>
        <div style={{ position: 'absolute', left: 520, top: 630, width: 880, height: 130, boxSizing: 'border-box', border: `6px solid ${GRN}`, background: 'rgba(12,194,129,0.12)', borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex="x^2+y^2=\,?" size={90} color={GRN} />
        </div>
      </H>
      <H t={s(1, 0.5)}>
        <div style={{ position: 'absolute', left: 1450, top: 650, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>real numbers</div>
      </H>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <EqCard x={90} y={110} w={900} size={90} header />
    <ChoiceRow x={60} y={700} size={46} />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <EqCard x={90} y={110} w={900} size={96} border={VIO} r1="x+y=4" r2="x^5+y^5=244" />
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

// ---------- sol1-guess ----------
const Guess: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const colX = [610, 790, 1200];
  return (
    <>
      <div style={{ position: 'absolute', left: 30, top: 30 }}>
        <MiniCard />
      </div>
      <H t={s(0, 0.2)}>
        {[
          ['x', colX[0]],
          ['y', colX[1]],
          ['x^5+y^5', colX[2]],
        ].map(([t, x]) => (
          <Tx key={t as string} x={x as number} y={110} tex={t as string} size={72} center color={C.muted} />
        ))}
        <div style={{ position: 'absolute', left: 500, top: 215, width: 1080, height: 6, background: C.line, borderRadius: 3 }} />
      </H>
      <H t={s(1, 0.2)}>
        <div style={{ position: 'absolute', left: 480, top: 250, width: 1100, height: 130, boxSizing: 'border-box', background: 'rgba(239,67,67,0.1)', border: `5px solid ${RED}`, borderRadius: 26 }} />
        <Tx x={colX[0]} y={285} tex="0" size={72} center color={RED} />
        <Tx x={colX[1]} y={285} tex="3" size={72} center color={RED} />
        <Tx x={colX[2]} y={285} tex="0+243=243" size={72} center color={RED} />
      </H>
      <Tag x={1700} y={282} t={s(1, 0.5)} size={56} color={RED} center>
        too big
      </Tag>
      <H t={s(2, 0.2)}>
        <div style={{ position: 'absolute', left: 480, top: 450, width: 1100, height: 130, boxSizing: 'border-box', background: 'rgba(33,196,93,0.12)', border: `5px solid ${OK}`, borderRadius: 26 }} />
        <Tx x={colX[0]} y={485} tex="1" size={72} center color={OK} />
        <Tx x={colX[1]} y={485} tex="2" size={72} center color={OK} />
        <Tx x={colX[2]} y={485} tex="1+32=33" size={72} center color={OK} />
      </H>
      <MkAt x={1640} y={485} ok t={s(2, 0.6)} size={64} />
      <TxH x={1030} y={640} tex="x^2+y^2=1+4=5" t={s(3, 0.25)} size={84} center />
      <Chip x={1030} y={760} t={s(3, 0.85)} size={72} center>
        C 5
      </Chip>
      <Chime at={s(3, 0.9)} />
    </>
  );
};
const MiniCard: React.FC = () => (
  <div style={{ width: 400, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '8px 14px', boxShadow: SHADOW }}>
    <EqRow tex="x+y=3" size={52} />
    <EqRow tex="x^5+y^5=33" size={52} />
    <EqRow tex="x^2+y^2=\,?" size={52} color={GRN} />
  </div>
);

// ---------- sol1-spread ----------
const NX = (v: number) => 300 + (v + 1) * 264;
const NY = 250;
const GX = (d: number) => 560 + d * 720;
const GY = (v: number) => 650 - v * 2.0;
const fd = (d: number) => 243 / 16 + 67.5 * d * d + 15 * d ** 4;
const Spread: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const d = f < s(2, 0.2) ? 0 : f < s(6, 0.1) ? 0.3 * ease(f, s(2, 0.2), 40) : 0.3 + 0.2 * ease(f, s(6, 0.1), 36);
  const dotsOn = ease(f, s(1, 0.05), 10);
  const strike = f >= s(3, 0.6);
  const hl = f >= s(3, 0.3);
  const cut = (t: string) => (strike ? `{\\color{#ef4343}\\cancel{${t}}}` : hl ? `{\\color{#7b61ff}${t}}` : t);
    const row = (sg: string) =>
    `(a${sg}d)^5=a^5${sg === '+' ? '+' : '-'}\\,${cut('5a^4d')}+10a^3d^2${sg === '+' ? '+' : '-'}\\,${cut('10a^2d^3')}+5ad^4${sg === '+' ? '+' : '-'}\\,${cut('d^5')}`;
  const gp = ease(f, s(5, 0.1), 60);
  const pts = rng(31).map((k) => `${GX(k * 0.05)},${GY(fd(k * 0.05))}`).join(' ');
  const gout = fadeTo(f, s(6, 0), 0, 10);
  return (
    <>
      <Chip x={960} y={105} t={s(0, 0.1)} out={s(2, 0)} color={VIO} size={64} center>
        a lucky guess ≠ proof
      </Chip>
      <div style={{ opacity: f < s(5, 0) ? ease(f, s(0, 0.4), 12) : f < s(6, 0) ? fadeTo(f, s(5, 0), 0, 8) : ease(f, s(6, 0), 12) }}>
        <div style={{ position: 'absolute', left: 300 - 20, top: NY - 4, width: 5 * 264 + 40, height: 8, background: C.line, borderRadius: 4 }} />
        {[-1, 0, 1, 2, 3, 4].map((v) => (
          <div key={v}>
            <div style={{ position: 'absolute', left: NX(v) - 2, top: NY - 14, width: 4, height: 28, background: C.muted }} />
            <Tx x={NX(v)} y={NY + 28} tex={`${v}`} size={52} center color={C.muted} />
          </div>
        ))}
        <div style={{ position: 'absolute', left: NX(1.5) - 4, top: NY - 30, width: 8, height: 60, background: VIO, borderRadius: 4 }} />
        <div style={{ position: 'absolute', left: NX(1.5 - d) - 24, top: NY - 24, width: 48, height: 48, borderRadius: '50%', background: GRN, opacity: dotsOn, boxShadow: '0 4px 14px rgba(0,0,0,0.2)' }} />
        <div style={{ position: 'absolute', left: NX(1.5 + d) - 24, top: NY - 24, width: 48, height: 48, borderRadius: '50%', background: VIO, opacity: dotsOn, boxShadow: '0 4px 14px rgba(0,0,0,0.2)' }} />
      </div>
      <TxH x={960} y={355} tex="1.5^5+1.5^5\approx15.2" t={s(1, 0.55)} out={s(3, 0)} size={72} center />
      <TxH x={NX(1.5) - 130} y={150} tex="1.5-d" t={s(2, 0.3)} out={s(4, 0)} size={56} center color={GRN} />
      <TxH x={NX(1.5) + 130} y={150} tex="1.5+d" t={s(2, 0.3)} out={s(4, 0)} size={56} center color={VIO} />
      <H t={s(3, 0.05)} out={s(5, 0)}>
        <Tx x={960} y={375} tex={row('+')} size={52} center />
        <Tx x={960} y={460} tex={row('-')} size={52} center />
        <Tx x={960} y={545} tex="a=1.5" size={64} center color={C.muted} />
      </H>
      <TxH x={960} y={650} tex="x^5+y^5\approx15.2{\color{#21c45d}+}67.5\,d^2{\color{#21c45d}+}15\,d^4" t={s(4, 0.2)} out={s(5, 0)} size={76} center />
      {/* graph */}
      <H t={s(5, 0.05)} out={s(6, 0)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M${GX(0)} ${GY(0)} H${GX(1.5) + 30} M${GX(0)} ${GY(0)} V${GY(250) - 20}`} stroke={INK} strokeWidth={5} fill="none" />
          {[0, 0.5, 1, 1.5].map((v) => (
            <path key={v} d={`M${GX(v)} ${GY(0)} v12`} stroke={INK} strokeWidth={4} />
          ))}
          {[0, 50, 100, 150, 200, 250].map((v) => (
            <path key={v} d={`M${GX(0)} ${GY(v)} h-12`} stroke={INK} strokeWidth={4} />
          ))}
          <path d={`M${GX(0)} ${GY(33)} H${GX(1.5)}`} stroke={VIO} strokeWidth={5} strokeDasharray="16 12" fill="none" />
          <polyline points={pts} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - gp} />
        </svg>
        {[0, 0.5, 1, 1.5].map((v) => (
          <Tx key={v} x={GX(v)} y={GY(0) + 18} tex={`${v}`} size={48} center color={C.muted} />
        ))}
        {[0, 50, 100, 150, 200, 250].map((v) => (
          <div key={v} style={{ position: 'absolute', left: GX(0) - 30 - 110, top: GY(v) - 26, width: 110, textAlign: 'right' }}>
            <Tex tex={`${v}`} size={48} color={C.muted} />
          </div>
        ))}
                <Tx x={GX(0) + 30} y={GY(250) - 40} tex="x^5+y^5" size={56} color={INK} />
        <Tx x={GX(1.5) + 40} y={GY(33) - 34} tex="33" size={56} color={VIO} />
        <Tx x={GX(1.5) + 40} y={GY(0) - 36} tex="\text{gap } d" size={52} color={C.muted} />
      </H>
      <H t={s(5, 0.6)} out={s(6, 0)}>
        <div style={{ position: 'absolute', left: GX(0.5) - 14, top: GY(33) - 14, width: 28, height: 28, borderRadius: '50%', background: VIO, border: '4px solid #fff' }} />
        <Tag x={GX(0.5) - 20} y={GY(33) - 110} t={0} size={50} color={VIO} center>
          only once
        </Tag>
      </H>
      <Tag x={960} y={GY(0) + 130} t={s(5, 0.35)} out={s(6, 0)} size={46} color={C.muted} center>
        d &lt; 0 just swaps x and y
      </Tag>
      {/* landing */}
      <TxH x={NX(1)} y={140} tex="1" t={s(6, 0.4)} size={72} center color={GRN} />
      <TxH x={NX(2)} y={140} tex="2" t={s(6, 0.4)} size={72} center color={VIO} />
      <Tag x={960} y={420} t={s(6, 0.5)} size={64} color={INK} center>
        the pair 1 and 2
      </Tag>
      <Chip x={960} y={540} t={s(6, 0.65)} size={80} center>
        C 5
      </Chip>
    </>
  );
};

// ---------- sol2 ----------
const Setup: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tag x={960} y={110} t={s(0, 0.15)} size={84} color={VIO} center>
        sum &amp; product
      </Tag>
      <H t={s(1, 0.1)}>
        <div style={{ position: 'absolute', left: 280, top: 330, width: 560, height: 190, boxSizing: 'border-box', border: `6px solid ${GRN}`, background: C.card, borderRadius: 30, boxShadow: SHADOW, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex="x+y=3" size={96} />
        </div>
        <Tag x={560} y={540} t={0} size={52} color={C.muted} center>
          the sum
        </Tag>
      </H>
      <H t={s(1, 0.4)}>
        <div style={{ position: 'absolute', left: 1080, top: 330, width: 560, height: 190, boxSizing: 'border-box', border: `6px solid ${VIO}`, background: C.card, borderRadius: 30, boxShadow: SHADOW, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex="xy=p" size={96} color={VIO} />
        </div>
        <Tag x={1360} y={540} t={0} size={52} color={C.muted} center>
          the product
        </Tag>
      </H>
    </>
  );
};

const Low: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TxH x={50} y={140} tex="(x+y)^2=x^2+2xy+y^2" t={s(0, 0.1)} size={52} />
      <TxH x={50} y={235} tex="9=x^2+y^2+2p" t={s(0, 0.6)} size={52} />
      <TxH x={50} y={430} tex="(x+y)^3=x^3+y^3+3xy(x+y)" t={s(2, 0.1)} size={48} />
      <TxH x={50} y={525} tex="27=x^3+y^3+3\cdot p\cdot3" t={s(2, 0.5)} size={48} />
      <TxH x={50} y={610} tex="27=x^3+y^3+9p" t={s(2, 0.8)} size={48} />
      <Ladder ts={[s(1, 0.3), s(3, 0.3), 1e6, 1e6]} star={s(1, 0.6)} />
    </>
  );
};

const Fifth: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TxH x={50} y={150} tex="(x^2+y^2)(x^3+y^3)" t={s(0, 0.15)} size={56} />
      <Arrow x1={LX - 12} y1={LY[0] + 38} x2={560} y2={175} t={s(0, 0.45)} out={s(1, 0.2)} />
      <Arrow x1={LX - 12} y1={LY[1] + 38} x2={600} y2={215} t={s(0, 0.6)} out={s(1, 0.2)} />
      <TxH x={50} y={270} tex="=x^5+{\color{#7b61ff}x^2y^3+x^3y^2}+y^5" t={s(1, 0.2)} size={56} />
      <TxH x={50} y={410} tex="x^2y^3+x^3y^2=x^2y^2(x+y)" t={s(2, 0.15)} size={48} color={VIO} />
      <TxH x={50} y={500} tex="=p^2\cdot3=3p^2" t={s(2, 0.55)} size={58} color={VIO} />
      <Ladder ts={[-30, -30, s(3, 0.35), 1e6]} />
    </>
  );
};

const Expand: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const parts: [string, number][] = [
    ['243', 0.15],
    ['-81p', 0.35],
    ['-54p', 0.55],
    ['+18p^2', 0.75],
  ];
  return (
    <>
      <Tx x={50} y={140} tex="(9-2p)(27-9p)" size={52} />
      <div style={{ position: 'absolute', left: 50, top: 235, display: 'flex', gap: 14, alignItems: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex="=" size={52} />
        {parts.map(([p, t]) => (
          <div key={p} style={{ opacity: ease(f, s(0, t), 10), transform: `translateY(${(1 - ease(f, s(0, t), 10)) * 12}px)` }}>
            <Tex tex={p} size={52} color={p === '243' ? INK : p.includes('p^2') ? VIO : GRN} />
          </div>
        ))}
      </div>
      <TxH x={50} y={335} tex="-81p-54p=-135p" t={s(0, 0.88)} size={54} color={GRN} />
      <TxH x={50} y={470} tex="18p^2-3p^2=15p^2" t={s(1, 0.2)} size={58} color={VIO} />
      <Ladder ts={[-30, -30, -30, s(2, 0.45)]} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TxH x={960} y={140} tex="243-135p+15p^2=33" t={s(0, 0.1)} size={80} center />
      <Tag x={1500} y={155} t={s(0, 0.55)} size={56} color={VIO}>
        −33
      </Tag>
      <TxH x={960} y={270} tex="15p^2-135p+210=0" t={s(1, 0.1)} size={80} center />
      <Tag x={1500} y={285} t={s(1, 0.6)} size={56} color={VIO}>
        ÷ 15
      </Tag>
      <TxH x={960} y={400} tex="p^2-9p+14=0" t={s(1, 0.85)} size={80} center />
      <TxH x={960} y={530} tex="(p-2)(p-7)=0" t={s(2, 0.25)} size={88} center color={GRN} />
      <Chip x={700} y={690} t={s(2, 0.6)} color={VIO} size={80} center>
        p = 2
      </Chip>
      <Chip x={1220} y={690} t={s(2, 0.75)} color={VIO} size={80} center>
        p = 7
      </Chip>
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const st = ease(f, s(2, 0.3), 14);
  return (
    <>
      <TxH x={960} y={60} tex="9-2p" t={s(0, 0.1)} size={96} center />
      <Arrow x1={880} y1={178} x2={560} y2={265} t={s(0, 0.35)} />
      <Arrow x1={1040} y1={178} x2={1360} y2={265} t={s(0, 0.35)} />
      <TxH x={520} y={280} tex="p=7" t={s(0, 0.5)} size={84} center color={VIO} />
      <TxH x={1400} y={280} tex="p=2" t={s(0, 0.6)} size={84} center color={VIO} />
      <H t={s(1, 0.3)}>
        <Tx x={365} y={400} tex="9-14=" size={84} center color={RED} />
        <div style={{ position: 'absolute', left: 575, top: 395, background: RED, color: '#fff', borderRadius: 999, padding: '0 34px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>
          −5
          <span style={{ marginLeft: 18, opacity: st, color: '#fff' }}>✗</span>
        </div>
      </H>
      <TxH x={520} y={540} tex="x^2\ge0,\ y^2\ge0" t={s(1, 0.65)} size={56} center />
      <Tag x={520} y={620} t={s(1, 0.8)} size={52} color={RED} center>
        so the sum is ≥ 0
      </Tag>
      <MkAt x={290} y={700} ok={false} t={s(2, 0.2)} size={100} />
      <Tag x={420} y={705} t={s(2, 0.35)} size={52} color={RED}>
        no real x, y
      </Tag>
      <Tag x={860} y={410} t={s(2, 0.45)} size={56} color={RED}>
        trap
      </Tag>
      <TxH x={1400} y={400} tex="9-4=5" t={s(3, 0.15)} size={84} center color={OK} />
      <TxH x={1400} y={520} tex="1\times2=2" t={s(3, 0.5)} size={72} center color={OK} />
      <MkAt x={1640} y={525} ok t={s(3, 0.6)} size={64} />
      <Chip x={1400} y={650} t={s(3, 0.88)} size={80} center>
        C 5
      </Chip>
      <Chime at={s(3, 0.9)} />
    </>
  );
};

const When: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const card = (x: number, title: string, sub: string, color: string, t: number) => (
    <H t={t}>
      <div style={{ position: 'absolute', left: x, top: 200, width: 800, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 32, padding: '34px 40px', boxShadow: SHADOW, textAlign: 'center' }}>
        <div style={{ fontSize: 72, fontWeight: 900, color }}>{title}</div>
        <div style={{ fontSize: 56, fontWeight: 800, marginTop: 20, lineHeight: 1.3 }}>{sub}</div>
      </div>
    </H>
  );
  return (
    <>
      {card(100, 'Test whole numbers', 'quick when the numbers look friendly', GRN, s(0, 0.25))}
      {card(1020, 'Sum & product', 'always works, and nothing else hides', VIO, s(1, 0.15))}
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; letter: string; v: string; t: number; children: React.ReactNode }> = ({ x, y, letter, v, t, children }) => (
  <H t={t}>
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 340, boxSizing: 'border-box', background: 'rgba(239,67,67,0.07)', border: `6px solid ${RED}`, borderRadius: 30, padding: '16px 30px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 64, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>
        <span style={{ background: RED, color: '#fff', borderRadius: 16, padding: '0 22px' }}>{letter}</span>
        <span>{v}</span>
      </div>
      {children}
    </div>
  </H>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sub = (tex: string, t: number, top: number, color = INK) => (
    <div style={{ position: 'absolute', left: 30, top, opacity: ease(f, t, 12), whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={52} color={color} />
    </div>
  );
  return (
    <>
      <TCard x={50} y={100} letter="A" v="−5 ✗" t={s(0, 0.05)}>
        {sub('p=7:\\ 9-14=-5', s(0, 0.35), 130)}
        <div style={{ position: 'absolute', left: 30, top: 240, fontSize: 56, fontWeight: 900, color: RED, opacity: ease(f, s(0, 0.6), 12) }}>trap</div>
      </TCard>
      <TCard x={1010} y={100} letter="B" v="0" t={s(1, 0.05)}>
        {sub('x^2+y^2=0\\Rightarrow x=y=0', s(1, 0.3), 95)}
        {sub('\\text{but } x+y=3', s(1, 0.65), 170)}
        {sub('1.5^2+1.5^2=4.5\\ \\text{smallest}', s(2, 0.3), 245, VIO)}
      </TCard>
      <TCard x={50} y={470} letter="D" v="7" t={s(3, 0.05)}>
        {sub('p=1:\\ 9-2=7', s(3, 0.3), 105)}
        {sub('243-135+15=123\\ne33', s(4, 0.3), 200)}
      </TCard>
      <TCard x={1010} y={470} letter="E" v="9" t={s(5, 0.05)}>
        {sub('(x+y)^2=9', s(5, 0.3), 100)}
        <div style={{ position: 'absolute', left: 30, top: 170, fontSize: 52, fontWeight: 800, opacity: ease(f, s(5, 0.55), 12), color: RED, whiteSpace: 'nowrap' }}>forgot the 2xy</div>
        {sub('xy=0:\\ 0\\ \\text{and}\\ 3\\to243', s(6, 0.3), 240)}
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={s(0, 0.1)}>
        <div style={{ position: 'absolute', left: 460, top: 120, width: 1000, boxSizing: 'border-box', background: C.card, border: `6px solid ${VIO}`, borderRadius: 32, padding: '24px', boxShadow: SHADOW, textAlign: 'center' }}>
          <Tex tex="x+y=4" size={104} />
          <div style={{ height: 14 }} />
          <Tex tex="x^5+y^5=244" size={104} />
        </div>
      </H>
      <TxH x={960} y={520} tex="x^2+y^2=\,?" t={s(1, 0.1)} size={112} center color={GRN} />
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TxH x={40} y={140} tex="x^2+y^2=16-2p" t={s(0, 0.25)} size={52} />
      <TxH x={40} y={250} tex="x^3+y^3=64-12p" t={s(0, 0.65)} size={52} />
      <TxH x={40} y={390} tex="x^5+y^5=(16-2p)(64-12p)-4p^2" t={s(1, 0.15)} size={48} />
      <TxH x={40} y={490} tex="=1024-320p+20p^2" t={s(1, 0.6)} size={52} />
      <TxH x={1000} y={140} tex="1024-320p+20p^2=244" t={s(2, 0.1)} size={52} />
      <Tag x={1000} y={225} t={s(2, 0.4)} size={52} color={VIO}>
        ÷ 20
      </Tag>
      <TxH x={1000} y={300} tex="p^2-16p+39=0" t={s(2, 0.6)} size={60} />
      <TxH x={1000} y={410} tex="(p-3)(p-13)=0" t={s(3, 0.1)} size={60} color={GRN} />
      <TxH x={1000} y={530} tex="p=13:\ 16-26=-10" t={s(3, 0.5)} size={56} color={RED} />
      <MkAt x={1800} y={535} ok={false} t={s(3, 0.8)} size={60} />
      <TxH x={1000} y={640} tex="p=3:\ 16-6=10" t={s(4, 0.1)} size={60} color={OK} />
      <TxH x={1000} y={745} tex="1^5+3^5=1+243=244" t={s(4, 0.45)} size={50} color={OK} />
      <MkAt x={1800} y={645} ok t={s(4, 0.6)} size={56} />
      <Chime at={s(4, 0.92)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const out = s(2, 0);
  const card = (y: number, color: string, t: number, children: React.ReactNode) => (
    <H t={t} out={out}>
      <div style={{ position: 'absolute', left: 160, top: y, width: 1600, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 30, padding: '22px 40px', boxShadow: SHADOW, fontSize: 58, fontWeight: 800, lineHeight: 1.35, textAlign: 'center' }}>{children}</div>
    </H>
  );
  return (
    <>
      {card(120, GRN, s(0, 0.15), <>Known sum? Call the product <i>p</i>.<br />Build each power sum from the sum and <i>p</i>.</>)}
      {card(440, VIO, s(1, 0.15), <>Solve for <i>p</i>, then drop any <i>p</i><br />that real numbers can’t make.</>)}
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-guess': Guess,
  'sol1-spread': Spread,
  'sol2-setup': Setup,
  'sol2-low': Low,
  'sol2-fifth': Fifth,
  'sol2-expand': Expand,
  'sol2-solve': Solve,
  'sol2-check': Check,
  'sol2-when': When,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the equation card, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It&apos;s <span style={{ color: RED }}>−5</span>?</span>]}>
    <div style={{ background: C.card, borderRadius: 36, padding: '22px 30px', boxShadow: '0 8px 30px rgba(30,40,80,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex="x+y=3" size={96} />
      <Tex tex="x^5+y^5=33" size={96} />
      <Tex tex="x^2+y^2=\,?" size={104} color={GRN} />
    </div>
  </ThumbFrame>
);
