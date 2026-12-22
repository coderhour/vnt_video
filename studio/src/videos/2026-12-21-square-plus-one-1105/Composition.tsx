import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-21-square-plus-one-1105';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const INK = C.ink;
const GREY = '#b5bac6';
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);
const SHADOW = '0 8px 30px rgba(30,40,80,0.07)';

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
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 52, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number; center?: boolean }> = ({ x, y, w, children, border, size = 50, t = 0, out, center }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '18px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: SHADOW, textAlign: center ? 'center' : undefined, whiteSpace: 'nowrap' }}>{children}</div>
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
/** Shifts a scene's layout down so its top row clears the chapter pill (which runs to y≈114). */
const DOWN = 35;
const Down: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateY(${DOWN}px)` }}>{children}</div>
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

// ---------- the test machine ----------
type GS = { t: number; ok: boolean } | undefined;
const GATE_BIG = { xs: [760, 1100, 1440], w: 300 };
const GATE_ROW = { xs: [150, 710, 1270], w: 500 };

const Gate: React.FC<{ x: number; y: number; w: number; h: number; p: string; st?: GS; lit?: [number, number?]; appear?: number; size?: number }> = ({ x, y, w, h, p, st, lit, appear = -30, size = 84 }) => {
  const f = useCurrentFrame();
  const q = ease(f, appear, 12);
  if (q <= 0) return null;
  const sp = st ? ease(f, st.t, 10) : 0;
  const lp = lit ? ease(f, lit[0], 10) * (lit[1] === undefined ? 1 : fadeTo(f, lit[1], 0, 10)) : 0;
  const col = st && sp > 0 ? (st.ok ? OK : RED) : GRN;
  const bg = st && sp > 0 ? (st.ok ? `rgba(33,196,93,${0.18 * sp})` : `rgba(239,67,67,${0.12 * sp})`) : C.card;
  const mp = st ? pop(f, st.t) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, border: `${6 + 4 * lp}px solid ${col}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, opacity: q, transform: `scale(${(0.9 + 0.1 * q) * (1 + 0.04 * lp)})`, boxShadow: lp > 0 ? `0 0 ${46 * lp}px rgba(12,194,129,0.55)` : SHADOW }}>
      <Tex tex={p} size={size} color={INK} />
      {st && sp > 0 && (
        <div style={{ transform: `scale(${Math.max(0, mp)})` }}>
          <Mk ok={st.ok} size={Math.round(h * 0.42)} />
        </div>
      )}
    </div>
  );
};
const Gates: React.FC<{ mode: 'big' | 'row'; y: number; h: number; primes?: string[]; states?: GS[]; lit?: ([number, number?] | undefined)[]; appear?: number[]; size?: number }> = ({ mode, y, h, primes = ['5', '13', '17'], states = [], lit = [], appear = [], size }) => {
  const L = mode === 'big' ? GATE_BIG : GATE_ROW;
  return (
    <>
      {primes.map((p, i) => (
        <Gate key={i} x={L.xs[i]} y={y} w={L.w} h={h} p={p} st={states[i]} lit={lit[i]} appear={appear[i]} size={size} />
      ))}
    </>
  );
};
/** The n^2+1 card at the left of the big machine, with an arrow into the gates. */
const MCard: React.FC<{ y: number; h: number; tex?: string; size?: number; arrow?: boolean }> = ({ y, h, tex = 'n^2+1', size = 100, arrow = true }) => (
  <>
    <div style={{ position: 'absolute', left: 100, top: y, width: 540, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={INK} />
    </div>
    {arrow && (
      <svg style={{ position: 'absolute', left: 646, top: y + h / 2 - 30 }} width={110} height={60} viewBox="0 0 110 60">
        <path d="M6 30 H92 M72 10 L96 30 L72 50" stroke={VIO} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )}
  </>
);
/** Result cards under the three row-gates. */
const ResCards: React.FC<{ items: ([string, number] | undefined)[]; y?: number }> = ({ items, y = 250 }) => (
  <>
    {items.map((it, i) =>
      it ? (
        <Card key={i} x={GATE_ROW.xs[i]} y={y} w={GATE_ROW.w} size={46} border={OK} t={it[1]} center>
          {it[0]}
        </Card>
      ) : null,
    )}
  </>
);
const R5: [string, number] = ['ends in 2, 3, 7, 8', -30];
const R13: [string, number] = ['remainder 5 or 8', -30];

// ---------- choices / question cards ----------
const CHOICES = [8, 18, 34, 47, 57];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; hi?: number; t?: number }> = ({ x, y, size = 50, start = () => 0, hi, t = 0 }) => {
  const f = useCurrentFrame();
  const hl = hi !== undefined ? ease(f, t, 12) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.4 }}>
      {CHOICES.map((c, i) => {
        const on = hi === i ? hl : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? `rgba(33,196,93,${0.2 + 0.5 * on})` : C.card, border: on > 0 ? `4px solid ${OK}` : '4px solid transparent', borderRadius: size * 0.4, padding: `${size * 0.2}px ${size * 0.45}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; texSize?: number; nT?: number; mT?: number; sT?: number }> = ({ x, y, w, size = 52, texSize = 64, nT = 1e6, mT = 1e6, sT = 1e6 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.5, boxShadow: SHADOW }}>
    What is the <Mark on={sT}>smallest</Mark> positive integer <i>n</i> such that{' '}
    <Mark on={nT}>
      <Tex tex="n^2+1" size={texSize} />
    </Mark>{' '}
    is <Mark on={mT}>divisible by</Mark>{' '}
    <Mark on={mT}>
      <Tex tex="1105" size={texSize} />
    </Mark>
    ?
  </div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const num = Math.min(12, 1 + Math.floor(f / 8));
  const flash = 0.5 + 0.5 * Math.cos(((f % 8) / 8) * Math.PI);
  const pu = 1 + 0.06 * pulse(f, s(1, 0.1), 40);
  return (
    <>
      <Tx x={960} y={120} tex="1105\mid n^2+1\ ?" size={96} center />
      <MCard y={330} h={190} />
      <Gates mode="big" y={330} h={190} />
      <div style={{ position: 'absolute', left: 100, top: 560, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', opacity: 0.6 + 0.4 * flash }}>
        <div style={{ background: C.card, border: `5px solid ${RED}`, borderRadius: 22, padding: '4px 34px', fontSize: 64, fontWeight: 900 }}>n = {num}</div>
        <Mk ok={false} size={64} />
      </div>
      <Chip x={760} y={580} t={s(0, 0.45)} color={VIO} size={70}>
        &lt; 1 in 100
      </Chip>
      <H t={s(1, 0.1)}>
        <div style={{ position: 'absolute', left: 760, top: 710, transform: `scale(${pu})`, transformOrigin: 'left center', background: C.card, border: `6px solid ${VIO}`, borderRadius: 999, padding: '6px 54px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>
          smallest n = <span style={{ color: VIO }}>?</span>
        </div>
      </H>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={0}>
        <QCard x={120} y={90} w={1680} />
      </H>
      <H t={s(1, 0.05)}>
        <div style={{ position: 'absolute', left: 960, top: 340, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
          <Tex tex="1105=5\times13\times17" size={88} />
        </div>
      </H>
      <Gates mode="big" y={490} h={160} appear={[s(1, 0.28), s(1, 0.48), s(1, 0.68)]} />
      <ChoiceRow x={490} y={700} size={60} start={(i) => s(2, 0.06 + i * 0.16)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={120} y={110} w={1680} nT={s(0, 0.35)} mT={s(0, 0.6)} sT={s(1, 0.35)} />
      <MCard y={420} h={160} />
      <Gates mode="big" y={420} h={160} />
      <Tag x={960} y={650} t={s(1, 0.3)} size={60} color={VIO} center>
        find the SMALLEST n that passes
      </Tag>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={70} y={150} w={1250} size={42} texSize={54} />
    <ChoiceRow x={70} y={560} size={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card x={70} y={250} w={1250} size={60} border={VIO}>
      smallest positive <i>n</i> with
    </Card>
    <Tx x={110} y={430} tex="185\mid n^2+1" size={120} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

// ---------- rungs (multiples of 1105) ----------
type RK = 'idle' | 'lit' | 'bad' | 'ok';
const RUNGS = [
  { k: 1, v: '1105' },
  { k: 2, v: '2210' },
  { k: 3, v: '3315' },
];
const Rungs: React.FC<{ y: number; t?: number; states?: [number, RK][][]; ghost?: boolean }> = ({ y, t = -30, states = [], ghost }) => {
  const f = useCurrentFrame();
  const xs = [160, 760, 1360];
  const q = ease(f, t, 12);
  return (
    <>
      {RUNGS.map((r, i) => {
        let kind: RK = 'idle';
        for (const [ts, k] of states[i] ?? []) if (f >= ts) kind = k;
        const col = kind === 'ok' ? OK : kind === 'bad' ? RED : kind === 'lit' ? AMB : C.line;
        const bg = kind === 'ok' ? 'rgba(33,196,93,0.18)' : kind === 'bad' ? 'rgba(239,67,67,0.1)' : kind === 'lit' ? 'rgba(245,159,10,0.14)' : C.card;
        return (
          <div key={i} style={{ position: 'absolute', left: xs[i], top: y + (1 - q) * 16, width: 400, height: 100, boxSizing: 'border-box', background: bg, border: `6px solid ${col}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, opacity: q * (ghost ? 0.6 : 1), whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 48, fontWeight: 900 }}>k={r.k}</span>
            <Tex tex={r.v} size={60} color={kind === 'idle' ? C.muted : INK} />
            {kind === 'ok' && <Mk ok size={46} />}
            {kind === 'bad' && <Mk ok={false} size={46} />}
          </div>
        );
      })}
    </>
  );
};

// ---------- sol1-flip ----------
const Flip: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tag x={960} y={120} t={s(0, 0.2)} out={s(1, 0)} size={84} center>
        flip it around
      </Tag>
      <H t={0} out={s(1, 0)}>
        <Tx x={960} y={290} tex="1105\mid n^2+1" size={110} center color={GRN} />
      </H>
      <H t={s(1, 0.15)}>
        <Tx x={960} y={290} tex="n^2+1=1105k" size={110} center />
      </H>
      <H t={s(2, 0.2)}>
        <Tx x={960} y={440} tex="n^2=1105k{\color{#f59f0a}-1}" size={110} center />
      </H>
      <Rungs y={600} t={s(3, 0.1)} />
      <Tag x={960} y={740} t={s(3, 0.55)} size={52} color={VIO} center>
        smallest rung that works = smallest n
      </Tag>
    </>
  );
};

// ---------- sol1-climb ----------
const Climb: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const nl = (v: number) => 500 + ((v - 1089) / 67) * 900;
  return (
    <Down>
      <Rungs y={100} states={[[[s(0, 0), 'lit'], [s(2, 0.6), 'bad']], [[s(3, 0.05), 'lit'], [s(6, 0.85), 'ok']], []]} />
      {/* rung 1 */}
      <H t={s(0, 0.15)} out={s(3, 0)}>
        <Tx x={960} y={250} tex="1105-1=1104" size={96} center />
        <Tag x={1400} y={266} t={s(0, 0.6)} size={52} color={VIO}>
          a perfect square?
        </Tag>
      </H>
      <H t={s(1, 0.1)} out={s(3, 0)}>
        <div style={{ position: 'absolute', left: 300, top: 640, width: 1300, height: 8, borderRadius: 4, background: GREY }} />
        {[1089, 1156].map((v) => (
          <div key={v}>
            <div style={{ position: 'absolute', left: nl(v) - 4, top: 610, width: 8, height: 70, background: INK }} />
            <Tx x={nl(v)} y={470} tex={`${v === 1089 ? '33' : '34'}^2=${v}`} size={64} center />
          </div>
        ))}
      </H>
      <H t={s(2, 0.15)} out={s(3, 0)}>
        <div style={{ position: 'absolute', left: nl(1104) - 18, top: 626, width: 36, height: 36, borderRadius: 18, background: RED }} />
        <Tx x={nl(1104)} y={700} tex="1104" size={64} center color={RED} />
        <div style={{ position: 'absolute', left: nl(1104) + 90, top: 690 }}>
          <Mk ok={false} size={60} />
        </div>
        <Tag x={1000} y={730} t={0} size={52} color={RED}>
          between two squares
        </Tag>
      </H>
      {/* rung 2 */}
      <H t={s(3, 0.15)}>
        <Tx x={960} y={250} tex="2210-1=2209" size={96} center />
      </H>
      <H t={s(4, 0.1)} out={s(5, 0)}>
        <Tx x={560} y={470} tex="\ldots3^2\to\ldots9" size={76} center color={GRN} />
        <Tx x={1360} y={470} tex="\ldots7^2\to\ldots9" size={76} center color={GRN} />
        <Tag x={960} y={620} t={s(4, 0.5)} size={56} color={VIO} center>
          only 3 and 7 square to …9
        </Tag>
      </H>
      <H t={s(5, 0.05)} out={s(6, 0)}>
        <Tx x={560} y={470} tex="45^2=2025" size={92} center color={C.muted} />
        <Tag x={560} y={600} t={s(5, 0.35)} size={52} color={C.muted} center>
          too small
        </Tag>
      </H>
      <Chip x={1270} y={468} t={s(5, 0.66)} out={s(6, 0)} color={VIO} size={80}>
        try 47
      </Chip>
      <H t={s(6, 0.1)}>
        <Tx x={960} y={470} tex="47\times47=2209" size={110} center color={OK} />
        <div style={{ position: 'absolute', left: 1530, top: 486 }}>
          <Mk ok size={72} />
        </div>
      </H>
      <H t={s(6, 0.5)}>
        <Tx x={960} y={650} tex="2209+1=2210=2\times1105" size={72} center />
      </H>
    </Down>
  );
};

// ---------- sol1-answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <Down>
      <Rungs y={100} states={[[[-30, 'bad']], [[-30, 'ok']], []]} />
      <H t={s(0, 0.1)}>
        <div style={{ position: 'absolute', left: 960, top: 280, transform: 'translateX(-50%)', background: '#eceef4', border: `5px solid ${GREY}`, borderRadius: 28, padding: '20px 40px', display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
          <Tex tex="n<47\;\Rightarrow\;n^2+1<2210\;\Rightarrow\;n^2+1=1105" size={62} color={C.muted} />
          <Mk ok={false} size={64} />
        </div>
      </H>
      <Chip x={960} y={440} t={s(1, 0.7)} size={120} center>
        47 · D
      </Chip>
      <ChoiceRow x={490} y={650} size={60} hi={3} t={s(1, 0.7)} />
      <Chime at={at(scene, 1, 0.97)} />
    </Down>
  );
};

// ---------- sol2-primes ----------
const Primes: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sh = ease(f, s(3, 0.15), 12);
  return (
    <>
      <H t={s(0, 0.2)} out={s(1, 0)}>
        <Rungs y={600} ghost />
        <Tx x={1780} y={620} tex="\dots" size={90} color={C.muted} />
        <Tag x={960} y={720} t={s(0, 0.6)} size={80} color={C.muted} center>
          50 tries?
        </Tag>
      </H>
      <Tx x={960} y={110} tex="1105\mid n^2+1" size={90} center />
      <MCard y={330} h={190} />
      <Gates mode="big" y={330} h={190} appear={[s(1, 0.1), s(1, 0.3), s(1, 0.5)]} />
      <Tag x={1100} y={560} t={s(2, 0.3)} out={s(3, 0)} size={60} color={VIO} center>
        3 different primes
      </Tag>
      <H t={s(3, 0.1)}>
        <div style={{ opacity: sh }}>
          <Tx x={960} y={580} tex="1105\mid n^2+1\iff 5,\,13,\,17\mid n^2+1" size={80} center color={GRN} />
        </div>
      </H>
    </>
  );
};

// ---------- sol2-five ----------
const SQ = [0, 1, 4, 9, 6, 5, 6, 9, 4, 1];
const Five: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const X0 = 300, ST = 150;
  return (
    <Down>
      <Gates mode="row" y={100} h={120} size={72} lit={[[s(0, 0.05), s(1, 0.9)], undefined, undefined]} />
      <H t={s(0, 0.3)} out={s(1, 0)}>
        <Tx x={960} y={380} tex="n^2+1\text{ ends in }0\text{ or }5" size={84} center />
      </H>
      <H t={s(1, 0.05)}>
        <Tx x={960} y={380} tex="n^2\text{ ends in }9\text{ or }4" size={84} center />
      </H>
      <H t={s(1, 0.2)}>
        <Tx x={150} y={520} tex="n" size={64} />
        <Tx x={130} y={640} tex="n^2" size={64} />
        {rng(10).map((d) => {
          const hit = [2, 3, 7, 8].includes(d);
          const cp = ease(f, s(1, 0.6 + 0.04 * [2, 3, 7, 8].indexOf(d)), 10) * (hit ? 1 : 0);
          return (
            <div key={d}>
              <div style={{ position: 'absolute', left: X0 + d * ST, top: 510, width: 120, height: 90, boxSizing: 'border-box', border: `5px solid ${cp > 0 ? OK : C.line}`, background: cp > 0 ? 'rgba(33,196,93,0.2)' : C.card, borderRadius: 20, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
              <div style={{ position: 'absolute', left: X0 + d * ST, top: 630, width: 120, height: 90, boxSizing: 'border-box', border: `5px solid ${cp > 0 ? OK : C.line}`, background: cp > 0 ? 'rgba(33,196,93,0.2)' : C.card, borderRadius: 20, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', color: cp > 0 ? INK : C.muted }}>{SQ[d]}</div>
            </div>
          );
        })}
      </H>
      <ResCards items={[['ends in 2, 3, 7, 8', s(1, 0.88)], undefined, undefined]} y={250} />
    </Down>
  );
};

// ---------- sol2-thirteen ----------
const Thirteen: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const vals = [1, 2, 5, 10, 17, 26, 37];
  const X0 = 320, ST = 200;
  const g1 = f >= s(1, 0.5);
  return (
    <Down>
      <Gates mode="row" y={100} h={120} size={72} lit={[undefined, [s(0, 0.05), s(5, 0.95)], undefined]} />
      <ResCards items={[R5, ['remainder 5 or 8', s(5, 0.88)], undefined]} />
      <H t={s(0, 0.4)} out={s(2, 0)}>
        <Tx x={960} y={400} tex="n=13q+r" size={96} center />
      </H>
      <H t={s(1, 0.15)} out={s(2, 0)}>
        <Tx x={960} y={540} tex={g1 ? 'n^2={\\color{#b5bac6}13(13q^2+2qr)}+{\\color{#f59f0a}r^2}' : 'n^2=13(13q^2+2qr)+r^2'} size={80} center />
      </H>
      <Tag x={960} y={660} t={s(1, 0.75)} out={s(2, 0)} size={60} color={AMB} center>
        only r matters!
      </Tag>
      <H t={s(2, 0.03)} out={s(4, 0)}>
        <Tx x={110} y={420} tex="r" size={64} />
        <Tx x={60} y={540} tex="r^2+1" size={64} />
        {vals.map((v, i) => {
          const win = f >= s(3, 0.1) && i === 5;
          const lose = f >= s(3, 0.1) && i !== 5;
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: X0 + i * ST, top: 410, width: 150, height: 90, boxSizing: 'border-box', background: C.card, border: `5px solid ${win ? OK : C.line}`, borderRadius: 20, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', color: lose ? GREY : INK }}>{i}</div>
              <div style={{ ...fadeUp(f, s(2, 0.3 + 0.09 * i), 8), position: 'absolute', left: X0 + i * ST, top: 530, width: 150, height: 90, boxSizing: 'border-box', background: win ? 'rgba(33,196,93,0.2)' : C.card, border: `5px solid ${win ? OK : C.line}`, borderRadius: 20, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', color: lose ? GREY : INK }}>{v}</div>
            </div>
          );
        })}
      </H>
      <H t={s(3, 0.2)} out={s(4, 0)}>
        <Tx x={960} y={680} tex="26=2\times13" size={84} center color={OK} />
      </H>
      <H t={s(3, 0.55)} out={s(4, 0)}>
        <Tx x={1500} y={680} tex="r=5" size={84} center color={OK} />
      </H>
      <H t={s(4, 0.1)}>
        <Tx x={960} y={380} tex="(13-r)^2=13(13-2r)+r^2" size={80} center />
      </H>
      <H t={s(4, 0.5)}>
        <Tx x={960} y={520} tex="5\;\longleftrightarrow\;8" size={110} center color={VIO} />
        <Tag x={960} y={650} t={s(4, 0.7)} size={52} color={C.muted} center>
          same remainder when squared
        </Tag>
      </H>
      <H t={s(5, 0.3)}>
        <Tx x={960} y={730} tex="8^2+1=65=5\times13" size={72} center color={OK} />
      </H>
    </Down>
  );
};

// ---------- sol2-seventeen ----------
const Seventeen: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const vals = [1, 2, 5, 10, 17, 26, 37, 50, 65];
  const X0 = 330, ST = 160;
  const win = f >= s(0, 0.82);
  return (
    <Down>
      <Gates mode="row" y={100} h={120} size={72} lit={[undefined, undefined, [s(0, 0.05), s(1, 0.95)]]} />
      <ResCards items={[R5, R13, ['remainder 4 or 13', s(1, 0.9)]]} />
      <H t={s(0, 0.1)}>
        <Tx x={110} y={400} tex="r" size={60} />
        <Tx x={40} y={510} tex="r^2+1" size={60} />
        {vals.map((v, i) => {
          const w = win && i === 4;
          const l = win && i !== 4;
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: X0 + i * ST, top: 390, width: 130, height: 80, boxSizing: 'border-box', background: C.card, border: `5px solid ${w ? OK : C.line}`, borderRadius: 18, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', color: l ? GREY : INK }}>{i}</div>
              <div style={{ ...fadeUp(f, s(0, 0.22 + 0.06 * i), 8), position: 'absolute', left: X0 + i * ST, top: 500, width: 130, height: 80, boxSizing: 'border-box', background: w ? 'rgba(33,196,93,0.2)' : C.card, border: `5px solid ${w ? OK : C.line}`, borderRadius: 18, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', color: l ? GREY : INK }}>{v}</div>
            </div>
          );
        })}
      </H>
      <H t={s(0, 0.84)}>
        <Tx x={110} y={625} tex="4^2+1=17" size={76} color={OK} />
      </H>
      <H t={s(1, 0.1)}>
        <Tx x={820} y={625} tex="17-4=13" size={76} color={VIO} />
      </H>
      <H t={s(1, 0.45)}>
        <Tx x={110} y={720} tex="13^2+1=170=10\times17" size={76} color={OK} />
      </H>
    </Down>
  );
};

// ---------- sol2-sieve ----------
const Sieve: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const nums = [4, 13, 21, 30, 38, 47];
  const steps = ['+9', '+8', '+9', '+8', '+9'];
  const X0 = 130, ST = 290;
  const red5 = [4, 21, 30];
  const red13 = [13, 38];
  const allOk = f >= s(4, 0.55);
  return (
    <Down>
      <Gates
        mode="row"
        y={100}
        h={120}
        size={72}
        states={[allOk ? { t: s(4, 0.55), ok: true } : undefined, allOk ? { t: s(4, 0.65), ok: true } : undefined, allOk ? { t: s(4, 0.75), ok: true } : undefined]}
        lit={[[s(2, 0.05), s(3, 0)], [s(3, 0.05), s(4, 0)], undefined]}
      />
      <ResCards items={[R5, R13, ['remainder 4 or 13', -30]]} />
      <H t={s(0, 0.3)} out={s(1, 0)}>
        <Tx x={960} y={480} tex="n=17m+4\ \text{ or }\ n=17m+13" size={84} center />
      </H>
      {nums.map((v, i) => {
        const t0 = s(1, 0.08 + 0.13 * i);
        const p = ease(f, t0, 10);
        const r5 = red5.includes(v) ? ease(f, s(2, 0.3 + 0.2 * red5.indexOf(v)), 10) : 0;
        const r13 = red13.includes(v) ? ease(f, s(3, 0.3 + 0.35 * red13.indexOf(v)), 10) : 0;
        const rr = Math.max(r5, r13);
        const g = v === 47 ? ease(f, s(4, 0.1), 10) : 0;
        const col = g > 0 ? OK : rr > 0 ? RED : C.line;
        return p <= 0 ? null : (
          <div key={v}>
            <div style={{ position: 'absolute', left: X0 + i * ST, top: 400, width: 190, height: 120, boxSizing: 'border-box', opacity: p * (1 - 0.45 * rr), transform: `translateY(${(1 - p) * 18}px)`, background: g > 0 ? 'rgba(33,196,93,0.22)' : rr > 0 ? 'rgba(239,67,67,0.1)' : C.card, border: `6px solid ${col}`, borderRadius: 26, fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW }}>{v}</div>
            {rr > 0 && (
              <div style={{ position: 'absolute', left: X0 + i * ST + 135, top: 380, opacity: rr }}>
                <Mk ok={false} size={56} />
              </div>
            )}
            {i < 5 && (
              <div style={{ position: 'absolute', left: X0 + i * ST + 190, top: 430, width: 100, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted, opacity: ease(f, t0 + 6, 10) }}>{steps[i]}</div>
            )}
          </div>
        );
      })}
      <H t={s(3, 0.3)} out={s(4, 0)}>
        <Tx x={X0 + 1 * ST + 95} y={560} tex="r=0" size={56} center color={RED} />
      </H>
      <H t={s(3, 0.65)} out={s(4, 0)}>
        <Tx x={X0 + 4 * ST + 95} y={560} tex="r=12" size={56} center color={RED} />
        <Tx x={X0 + 4 * ST + 95} y={640} tex="38=2\times13+12" size={56} center color={C.muted} />
      </H>
      <H t={s(4, 0.1)}>
        <Tx x={960} y={555} tex="47=3\times13+8" size={84} center color={OK} />
      </H>
      <H t={s(5, 0.1)} out={s(6, 0)}>
        <Card x={140} y={690} w={760} size={52} border={OK} t={0} center>
          Solution 1: 47
        </Card>
        <Card x={1020} y={690} w={760} size={52} border={OK} t={0} center>
          Solution 2: 47
        </Card>
      </H>
      <Card x={290} y={690} w={1340} size={54} border={VIO} t={s(6, 0.15)} center>
        pick it when climbing drags on and on
      </Card>
    </Down>
  );
};

// ---------- traps ----------
const TrapBlock: React.FC<{ letter: string; val: string; t0: number; t1?: number; rows: [string, number, number?][]; gates: [boolean, boolean, boolean]; gT: number; note: string; nT: number; noteColor?: string }> = ({ letter, val, t0, t1, rows, gates, gT, note, nT, noteColor = RED }) => (
  <>
    <H t={t0} out={t1}>
      <div style={{ position: 'absolute', left: 120, top: 100, background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '10px 44px', fontSize: 72, fontWeight: 900, boxShadow: SHADOW, whiteSpace: 'nowrap' }}>
        <span style={{ color: RED }}>{letter}</span> · {val}
      </div>
    </H>
    {rows.map(([tex, t, y], i) => (
      <H key={i} t={t} out={t1}>
        <Tx x={960} y={y ?? 270} tex={tex} size={76} center />
      </H>
    ))}
    <Gates mode="big" y={480} h={150} appear={[t0, t0, t0].map(() => t0)} />
    {gates.map((ok, i) => (
      <TrapPip key={i} i={i} ok={ok} t={gT + i * 6} t0={t0} t1={t1} />
    ))}
    <Tag x={960} y={670} t={nT} out={t1} size={64} color={noteColor} center>
      {note}
    </Tag>
  </>
);
const TrapPip: React.FC<{ i: number; ok: boolean; t: number; t0: number; t1?: number }> = ({ i, ok, t, t1 }) => (
  <H t={t} out={t1}>
    <div style={{ position: 'absolute', left: GATE_BIG.xs[i] + 300 - 40, top: 480 - 34 }}>
      <Mk ok={ok} size={72} />
    </div>
  </H>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <Down>
      <TrapBlock letter="A" val="8" t0={0} t1={s(2, 0)} rows={[['8^2+1=65=5\\times13', s(0, 0.5)]]} gates={[true, true, false]} gT={s(1, 0.1)} note="forgot 17" nT={s(1, 0.5)} />
      <TrapBlock letter="B" val="18" t0={s(2, 0)} t1={s(3, 0)} rows={[['18^2+1=325=25\\times13', s(2, 0.15)]]} gates={[true, true, false]} gT={s(2, 0.55)} note="17 is missing again" nT={s(2, 0.8)} />
      <TrapBlock letter="C" val="34" t0={s(3, 0)} t1={s(5, 0)} rows={[['34=2\\times17', s(3, 0.35), 195], ['34^2+1=1157=13\\times89', s(4, 0.1), 320]]} gates={[false, true, false]} gT={s(4, 0.5)} note="17 sits in n, not in n²+1" nT={s(3, 0.7)} />
      <TrapBlock letter="E" val="57" t0={s(5, 0)} rows={[['57^2+1=3250=2\\times5^3\\times13', s(5, 0.1)]]} gates={[true, true, false]} gT={s(5, 0.55)} note="17 doesn't divide it" nT={s(5, 0.8)} />
      <H t={s(6, 0.3)}>
        <Tx x={1560} y={655} tex="57>47" size={84} center color={RED} />
      </H>
    </Down>
  );
};

// ---------- variant ----------
const GATE2 = { xs: [460, 1060], w: 400 };
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <Down>
      <Card x={160} y={110} w={1600} size={56} border={VIO} t={0} center>
        smallest positive <i>n</i> such that
      </Card>
      <Tx x={960} y={270} tex="185\mid n^2+1" size={130} center />
      <H t={s(1, 0.15)}>
        <Tx x={960} y={450} tex="185=5\times37" size={100} center />
      </H>
      {[0, 1].map((i) => {
        const q = ease(f, s(1, 0.4 + 0.2 * i), 12);
        return q <= 0 ? null : (
          <div key={i} style={{ position: 'absolute', left: GATE2.xs[i], top: 600, width: GATE2.w, height: 150, boxSizing: 'border-box', border: `6px solid ${GRN}`, background: C.card, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: q, boxShadow: SHADOW }}>
            <Tex tex={['5', '37'][i]} size={84} />
          </div>
        );
      })}
    </Down>
  );
};

// ---------- variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const g2 = [340, 1040];
  const chips = [6, 31, 43];
  const bad = (v: number) => (v === 6 || v === 31 ? ease(f, s(3, 0.12 + 0.12 * (v === 31 ? 1 : 0)), 10) : 0);
  const good = ease(f, s(3, 0.34), 10);
  return (
    <Down>
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: g2[i], top: 100, width: 540, height: 120, boxSizing: 'border-box', border: `6px solid ${GRN}`, background: C.card, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW }}>
          <Tex tex={['5', '37'][i]} size={72} />
        </div>
      ))}
      <Card x={340} y={250} w={540} size={46} border={OK} t={s(2, 0.7)} center>
        ends in 2, 3, 7, 8
      </Card>
      <Card x={1040} y={250} w={540} size={46} border={OK} t={s(1, 0.88)} center>
        remainder 6 or 31
      </Card>
      <H t={s(0, 0.3)} out={s(2, 0)}>
        <Tx x={960} y={400} tex="6^2+1=37" size={110} center color={OK} />
      </H>
      <H t={s(1, 0.2)} out={s(2, 0)}>
        <Tag x={960} y={540} t={0} size={60} color={VIO} center>
          r = 0 … 18: only 6
        </Tag>
        <Tx x={960} y={640} tex="37-6=31" size={90} center color={VIO} />
      </H>
      <H t={s(2, 0.05)} out={s(4, 0)}>
        {chips.map((v, i) => {
          const p = ease(f, s(2, 0.12 + 0.16 * i), 10);
          const b = bad(v);
          const gd = v === 43 ? good : 0;
          return (
            <div key={v} style={{ opacity: p }}>
              <div style={{ position: 'absolute', left: 430 + i * 410, top: 380, width: 240, height: 130, boxSizing: 'border-box', background: gd > 0 ? 'rgba(33,196,93,0.22)' : b > 0 ? 'rgba(239,67,67,0.1)' : C.card, border: `6px solid ${gd > 0 ? OK : b > 0 ? RED : C.line}`, borderRadius: 26, fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW }}>{v}</div>
              {(b > 0 || gd > 0) && (
                <div style={{ position: 'absolute', left: 430 + i * 410 + 170, top: 350, opacity: Math.max(b, gd) }}>
                  <Mk ok={gd > 0} size={60} />
                </div>
              )}
              {(b > 0 || gd > 0) && (
                <div style={{ position: 'absolute', left: 430 + i * 410 - 40, top: 530, width: 320, textAlign: 'center', fontSize: 48, fontWeight: 800, color: gd > 0 ? OK : RED, opacity: Math.max(b, gd) }}>ends in {v % 10}</div>
              )}
            </div>
          );
        })}
      </H>
      <H t={s(3, 0.4)} out={s(4, 0)}>
        <Tx x={960} y={650} tex="43^2+1=1850=10\times185" size={84} center color={OK} />
      </H>
      <H t={s(4, 0.05)}>
        <Tag x={160} y={370} t={0} size={52} color={C.muted}>
          climb the multiples
        </Tag>
        {rng(10).map((i) => {
          const p = ease(f, s(4, 0.08 + 0.05 * i), 8);
          const last = i === 9;
          return (
            <div key={i} style={{ position: 'absolute', left: 160 + i * 160, top: 440, width: 130, height: 100, boxSizing: 'border-box', opacity: p, background: last ? 'rgba(33,196,93,0.22)' : C.card, border: `5px solid ${last ? OK : C.line}`, borderRadius: 20, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', color: last ? INK : C.muted }}>
              {i + 1}
            </div>
          );
        })}
        <Tag x={800} y={370} t={s(4, 0.5)} size={60} color={C.muted}>
          10 tries
        </Tag>
      </H>
      <H t={s(4, 0.6)}>
        <Tag x={160} y={590} t={0} size={52} color={C.muted}>
          prime by prime
        </Tag>
        {chips.map((v, i) => (
          <div key={v} style={{ position: 'absolute', left: 160 + i * 190, top: 660, width: 160, height: 100, boxSizing: 'border-box', background: v === 43 ? 'rgba(33,196,93,0.22)' : C.card, border: `5px solid ${v === 43 ? OK : C.line}`, borderRadius: 20, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
        ))}
        <Tag x={800} y={590} t={0} size={60} color={OK}>
          3 tries
        </Tag>
      </H>
      <Chime at={at(scene, 3, 0.97)} />
    </Down>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const out = s(1, 0);
  return (
    <>
      <Card x={160} y={110 + DOWN} w={1600} size={58} border={GRN} t={s(0, 0.12)} out={out} center>
        different primes → test each prime's remainders<br />→ combine the lists
      </Card>
      <H t={s(0, 0.3)} out={out}>
        <Gates mode="big" y={460 + DOWN} h={190} />
        <MCard y={460 + DOWN} h={190} />
      </H>
      <SignOff start={at(scene, 1, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-flip': Flip,
  'sol1-climb': Climb,
  'sol1-answer': Answer1,
  'sol2-primes': Primes,
  'sol2-five': Five,
  'sol2-thirteen': Thirteen,
  'sol2-seventeen': Seventeen,
  'sol2-sieve': Sieve,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 8 goes through the gates and fails at 17. No 47, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It&apos;s <span style={{ color: RED }}>8</span>?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
      <div style={{ background: C.card, borderRadius: 32, padding: '16px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
        <Tex tex="8^2+1=65" size={92} />
      </div>
      <svg width={80} height={60} viewBox="0 0 80 60">
        <path d="M40 4 V50 M20 32 L40 54 L60 32" stroke={VIO} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ display: 'flex', gap: 18 }}>
        {[
          ['5', true],
          ['13', true],
          ['17', false],
        ].map(([p, ok]) => (
          <div key={p as string} style={{ width: 180, height: 200, boxSizing: 'border-box', border: `8px solid ${ok ? OK : RED}`, background: ok ? 'rgba(33,196,93,0.16)' : 'rgba(239,67,67,0.14)', borderRadius: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Tex tex={p as string} size={84} />
            <Mk ok={ok as boolean} size={ok ? 60 : 84} />
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
