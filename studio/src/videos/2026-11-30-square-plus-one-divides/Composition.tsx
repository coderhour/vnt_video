import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark, Pill } from '../../lib/ui';

export const SLUG = '2026-11-30-square-plus-one-divides';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const INK = C.ink;
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);


// ---------- helpers ----------
const G: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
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
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number; center?: boolean }> = ({ x, y, w, children, border, size = 50, t = 0, out, center }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '18px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; rot?: number }> = ({ x, y, text, color = INK, size = 52, anchor = 'middle', rot }) => (
  <text x={x} y={y} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>
    {text}
  </text>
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
const MkAt: React.FC<{ x: number; y: number; ok: boolean; t: number; out?: number; size?: number }> = ({ x, y, ok, t, out, size }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y }}>
      <Mk ok={ok} size={size} />
    </div>
  </H>
);

/** Row of choice chips; `hi` lights one green at time `t`; `reds` outlines wrong chips from the given frames. */
const CHOICES = [20, 21, 2025, 2045, 2046];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; hi?: number; t?: number; reds?: Record<number, number> }> = ({ x, y, size = 50, start = () => 0, hi, t = 0, reds = {} }) => {
  const f = useCurrentFrame();
  const hl = hi !== undefined ? ease(f, t, 12) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.4 }}>
      {CHOICES.map((c, i) => {
        const on = hi === i ? hl : 0;
        const rd = reds[i] !== undefined ? ease(f, reds[i], 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? `rgba(33,196,93,${0.2 + 0.5 * on})` : rd > 0 ? `rgba(239,67,67,${0.1 * rd})` : C.card, border: on > 0 ? `4px solid ${OK}` : rd > 0 ? `4px solid ${RED}` : '4px solid transparent', borderRadius: size * 0.4, padding: `${size * 0.2}px ${size * 0.45}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; tex: string; size?: number; border?: string; fill?: string; op?: number }> = ({ x, y, w, h, tex, size = 56, border = C.line, fill = C.card, op = 1 }) =>
  op <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `5px solid ${border}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: op, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {tex && <Tex tex={tex} size={size} color={INK} />}
    </div>
  );

// ---------- shared pieces ----------
const AMBT = (t: string) => `{\\color{#f59f0a}${t}}`;
const DIV = '(n^3+2025)\\div(n^2+1)';

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; texSize?: number; sumT?: number; allT?: number }> = ({ x, y, w, size = 52, texSize = 84, sumT = 1e6, allT = 1e6 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    <div>
      What is the <Mark on={sumT}>sum</Mark> of <Mark on={allT}>all</Mark> positive integers <i>n</i> for which
    </div>
    <div style={{ display: 'flex', justifyContent: 'center', marginTop: 6, whiteSpace: 'nowrap' }}>
      <Tex tex="n^2+1\ \text{divides}\ n^3+2025\,?" size={texSize} />
    </div>
  </div>
);

const KeyBox: React.FC<{ t: number }> = ({ t }) => (
  <H t={t}>
    <Box x={80} y={120} w={800} h={104} tex="n^2+1\mid 2025-n" size={68} border={GRN} />
  </H>
);

/** "found" tray, top right: chips appear at the given frames, in order. */
const Tray: React.FC<{ items: [string, number][] }> = ({ items }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1000, top: 124, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
      <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>found:</div>
      {items.map(([txt, t], i) => {
        const p = pop(f, t);
        return p <= 0 ? null : (
          <div key={i} style={{ transform: `scale(${p})`, background: 'rgba(33,196,93,0.18)', border: `4px solid ${OK}`, borderRadius: 18, padding: '4px 22px', fontSize: 54, fontWeight: 900, color: INK }}>{txt}</div>
        );
      })}
    </div>
  );
};

const Dash: React.FC<{ w?: number; h?: number }> = ({ w = 110, h = 84 }) => (
  <div style={{ width: w, height: h, border: `5px dashed ${RED}`, borderRadius: 16, boxSizing: 'border-box', background: 'rgba(239,67,67,0.08)' }} />
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const pu = 1 + 0.07 * pulse(f, s(1, 0.1), 40);
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 160, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: C.card, borderRadius: 36, padding: '30px 70px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
        <Tex tex={DIV} size={124} />
      </div>
      <H t={s(0, 0.6)}>
        <div style={{ position: 'absolute', left: 960, top: 470, transform: 'translateX(-50%)', fontSize: 70, fontWeight: 900, color: INK }}>n = ?</div>
      </H>
      <H t={s(0, 0.72)}>
        <div style={{ position: 'absolute', left: 330, top: 640, transform: `scale(${pu})` }}><Pill x={0} y={0} color={VIO} style={{ position: 'relative', fontSize: 70, padding: '16px 52px' }}>under 50</Pill></div>
        <div style={{ position: 'absolute', left: 1030, top: 640, transform: `scale(${pu})` }}><Pill x={0} y={0} color={GRN} style={{ position: 'relative', fontSize: 70, padding: '16px 52px' }}>over 2000</Pill></div>
        <Tag x={960} y={630} t={0} size={80} color={C.muted} center>?</Tag>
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
        <QCard x={120} y={160} w={1680} />
      </H>
      <ChoiceRow x={120} y={560} size={64} start={(i) => (i < 3 ? s(3, i * 0.25) : s(4, (i - 3) * 0.3))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={120} y={150} w={1680} sumT={s(1, 0.35)} allT={s(1, 0.1)} />
      <Tag x={960} y={470} t={s(0, 0.35)} size={60} color={AMB} center>
        divides = goes in evenly, remainder 0
      </Tag>
      <H t={s(0, 0.6)}>
        <Tx x={960} y={560} tex="\text{remainder}=0" size={84} center color={AMB} />
      </H>
      <H t={s(1, 0.35)}>
        <Pill x={600} y={690} color={GRN} style={{ fontSize: 64, padding: '14px 50px' }}>find EVERY n, then add</Pill>
      </H>
    </>
  );
};

// ---------- pause cards ----------
const PauseCard: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    {variant ? (
      <>
        <div style={{ position: 'absolute', left: 80, top: 250, background: C.card, borderRadius: 32, padding: '30px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <Tex tex="(n^3+21)\div(n^2+1)" size={96} />
        </div>
        <Tag x={80} y={470} t={0} size={60} color={C.muted}>sum of all positive n?</Tag>
      </>
    ) : (
      <>
        <QCard x={70} y={170} w={1250} size={42} texSize={66} />
        <ChoiceRow x={70} y={560} size={50} />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseCard scene={scene} variant />;

// ---------- sol1-idea ----------
const Idea: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const U = 58, GAP = 14, X0 = 960 - (23 * U + 4 * GAP) / 2;
  const grp = (k: number) => Math.floor(k / 5);
  return (
    <>
      <Tag x={960} y={160} t={s(0, 0.1)} size={58} color={INK} center>
        take away copies of the divisor: the remainder stays
      </Tag>
      <div style={{ position: 'absolute', left: 0, top: 0 }}>
        {rng(23).map((k) => {
          const g = grp(k);
          const tOn = k < 20 ? s(1, 0.15 + 0.14 * g) : s(1, 0.75);
          const on = ease(f, tOn, 10);
          const col = k < 20 ? GRN : AMB;
          return (
            <div key={k} style={{ position: 'absolute', left: X0 + k * U + g * GAP, top: 400, width: U - 6, height: 90, borderRadius: 12, boxSizing: 'border-box', background: on > 0 ? col : '#d9dde8', opacity: 0.55 + 0.45 * on, border: `3px solid ${on > 0 ? col : '#c8cddb'}` }} />
          );
        })}
      </div>
      <H t={s(1, 0.55)}>
        <Tx x={960} y={560} tex={`23=4\\cdot5+${AMBT('3')}`} size={110} center />
      </H>
      <Tag x={960} y={720} t={s(1, 0.78)} size={56} color={AMB} center>
        remainder 3
      </Tag>
    </>
  );
};

// ---------- sol1-subtract ----------
const Subtract: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const done = f >= s(3, 0.05);
  const res = f >= s(3, 0.4);
  return (
    <>
      <H t={s(0, 0.1)}>
        <Tx x={140} y={260} tex="n^3+2025" size={88} />
        <Tag x={720} y={282} t={s(0, 0.45)} size={52} color={AMB}>how many copies of n² + 1?</Tag>
      </H>
      <H t={s(1, 0.15)}>
        <Tx x={140} y={390} tex="n(n^2+1)=n^3+n" size={88} />
      </H>
      <H t={s(2, 0.1)}>
        <div style={{ position: 'absolute', left: 140, top: 520, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
          <Tex tex={done ? '(\\cancel{n^3}+2025)-(\\cancel{n^3}+n)' : '(n^3+2025)-(n^3+n)'} size={88} />
          {res && <Tex tex={`=\\,${AMBT('2025-n')}`} size={88} />}
        </div>
      </H>
      {res && (
        <Tag x={140} y={650} t={s(3, 0.4)} size={52} color={AMB}>
          the leftover
        </Tag>
      )}
      <KeyBox t={s(4, 0.15)} />
    </>
  );
};

// ---------- sol1-zero ----------
const Zero: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <KeyBox t={0} />
      <Tray items={[['2025', s(1, 0.55)]]} />
      <H t={s(0, 0.2)}>
        <Tx x={960} y={320} tex="2025-n=0" size={96} center />
      </H>
      <Tag x={960} y={250} t={s(0, 0.1)} size={50} color={C.muted} center>leftover = 0?</Tag>
      <H t={s(1, 0.2)}>
        <div style={{ position: 'absolute', left: 960, top: 440, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap' }}>
          <Tex tex="n=2025" size={110} color={OK} />
          <Mk ok size={80} />
        </div>
      </H>
      <H t={s(2, 0.15)}>
        <Tx x={960} y={640} tex="2025^3+2025=2025\cdot(2025^2+1)" size={80} center />
      </H>
    </>
  );
};

// ---------- sol1-bound ----------
const AX = { y: 470, x0: 120, x1: 1840, t0: 160, t44: 480, t45: 600, t2025: 1300 };
const Bound: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const seg = ease(f, s(6, 0.3), 18);
  return (
    <>
      <KeyBox t={0} />
      <Tray items={[['2025', 0]]} />
      {/* top row, one idea per line */}
      <H t={s(0, 0.15)} out={s(1, 0.1)}>
        <Tx x={960} y={250} tex="\text{nonzero multiple of }d\;\Rightarrow\;\text{size}\ge d" size={68} center />
      </H>
      <H t={s(1, 0.2)} out={s(2, 0.1)}>
        <Tx x={960} y={250} tex="n>2025:\;\;2025-n<0" size={80} center color={RED} />
      </H>
      <H t={s(2, 0.15)} out={s(3, 0.1)}>
        <div style={{ position: 'absolute', left: 960, top: 250, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          <Tex tex="n-2025<n^2+1" size={80} color={RED} />
          <Mk ok={false} size={70} />
        </div>
      </H>
      <H t={s(3, 0.15)} out={s(6, 0.1)}>
        <Tx x={960} y={250} tex="n^2+1\le2025-n" size={92} center />
      </H>
      <H t={s(6, 0.15)}>
        <Tx x={960} y={250} tex="n\le44" size={110} center color={OK} />
      </H>
      {/* number line */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={AX.x0} y1={AX.y} x2={AX.x1} y2={AX.y} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M880 440 L900 500 M905 440 L925 500" stroke={INK} strokeWidth={6} fill="none" />
        {[[AX.t0, '0'], [AX.t44, '44'], [AX.t45, '45'], [AX.t2025, '2025']].map(([x, l]) => (
          <g key={l as string}>
            <line x1={x as number} y1={AX.y - 22} x2={x as number} y2={AX.y + 22} stroke={INK} strokeWidth={7} />
            <Lbl x={x as number} y={AX.y + 62} text={l as string} size={50} />
          </g>
        ))}
        {f >= s(1, 0.2) && <g opacity={ease(f, s(1, 0.2), 12)}>
          <rect x={AX.t2025} y={AX.y - 36} width={AX.x1 - AX.t2025} height={72} fill={RED} fillOpacity={0.28} />
          <Lbl x={(AX.t2025 + AX.x1) / 2} y={AX.y - 80} text="n > 2025" size={52} color={RED} />
        </g>}
        {f >= s(2, 0.6) && <g opacity={ease(f, s(2, 0.6), 12)}>
          <path d={`M${AX.t2025 + 90} ${AX.y - 28} L${AX.x1 - 90} ${AX.y + 28} M${AX.x1 - 90} ${AX.y - 28} L${AX.t2025 + 90} ${AX.y + 28}`} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </g>}
        {seg > 0 && <g opacity={seg}>
          <rect x={AX.t0 + 26} y={AX.y - 20} width={(AX.t44 - AX.t0 - 26) * seg} height={40} rx={20} fill={OK} fillOpacity={0.85} />
          <Lbl x={(AX.t0 + AX.t44) / 2} y={AX.y - 80} text="1 to 44" size={52} color={OK} />
        </g>}
        {f >= s(4, 0.1) && <g opacity={ease(f, s(4, 0.1), 12)}>
          <circle cx={AX.t45} cy={AX.y} r={30} fill="none" stroke={AMB} strokeWidth={8} />
        </g>}
      </svg>
      {/* lower rows */}
      <H t={s(4, 0.1)} out={s(5, 0.05)}>
        <Tx x={960} y={620} tex="45^2=2025" size={84} center color={AMB} />
        <div style={{ position: 'absolute', left: 960, top: 730, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          <Tex tex="n=45:\;\;2026>1980" size={84} color={RED} />
          <Mk ok={false} size={70} />
        </div>
      </H>
      <H t={s(5, 0.15)} out={s(6, 0.1)}>
        <div style={{ position: 'absolute', left: 960, top: 660, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          <Tex tex="n=44:\;\;1937\le1981" size={88} color={OK} />
          <Mk ok size={70} />
        </div>
      </H>
    </>
  );
};

// ---------- sol1-scan ----------
const CELL = { w: 112, h: 98, x0: 100, y0: 250 };
const BAD = (k: number) => [2, 3, 7, 8].includes(k % 10);
const REST = rng(44).map((i) => i + 1).filter((k) => !BAD(k));
const Scan: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <KeyBox t={0} />
      <Tray items={[['2025', 0], ['1', s(3, 0.92)], ['20', s(4, 0.92)]]} />
      {rng(44).map((i) => {
        const k = i + 1;
        const r = Math.floor(i / 11), c = i % 11;
        const bad = BAD(k);
        const hint = bad ? ease(f, s(0, 0.45), 12) : 0;
        const strike = bad ? ease(f, s(1, 0.35 + 0.03 * (i % 12)), 10) : 0;
        let bg = C.card, fg = INK, border = C.line, op = 1;
        if (bad) {
          bg = hint > 0 ? `rgba(245,159,10,${0.25 * hint})` : C.card;
          border = hint > 0 ? AMB : C.line;
          op = 1 - 0.65 * strike;
        } else {
          const idx = REST.indexOf(k);
          const tt = s(2, 0.05 + 0.85 * (idx / REST.length));
          const sw = ease(f, tt, 8);
          if (k === 1 || k === 20) {
            bg = `rgba(33,196,93,${0.1 + 0.4 * sw})`; border = sw > 0.2 ? OK : C.line;
          } else {
            op = 1 - 0.55 * sw;
            bg = `rgba(138,145,160,${0.15 * sw})`;
          }
        }
        return (
          <div key={k} style={{ position: 'absolute', left: CELL.x0 + c * CELL.w, top: CELL.y0 + r * CELL.h, width: CELL.w - 10, height: CELL.h - 10, boxSizing: 'border-box', background: bg, border: `4px solid ${border}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: fg, opacity: op }}>
            {k}
            {strike > 0 && <svg style={{ position: 'absolute', left: 0, top: 0 }} width={CELL.w - 18} height={CELL.h - 18}><path d={`M10 ${CELL.h - 28} L${CELL.w - 28} 10`} stroke={RED} strokeWidth={7} strokeLinecap="round" opacity={strike} /></svg>}
          </div>
        );
      })}
      <H t={s(0, 0.45)}>
        <Tx x={1390} y={260} tex="5\mid n^2+1" size={64} color={AMB} />
      </H>
      <H t={s(1, 0.3)}>
        <Tx x={1390} y={380} tex="5\nmid 2025-n" size={64} color={RED} />
      </H>
      <Tag x={1390} y={500} t={s(1, 0.85)} size={50} color={C.muted}>
        26 left
      </Tag>
      <H t={s(3, 0.15)}>
        <div style={{ position: 'absolute', left: 100, top: 670, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
          <Tex tex="n=1:\;\;2024\div2=1012" size={64} />
          <Mk ok size={56} />
        </div>
      </H>
      <H t={s(4, 0.1)}>
        <div style={{ position: 'absolute', left: 100, top: 760, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
          <Tex tex="n=20:\;\;2005\div401=5" size={64} />
          <Mk ok size={56} />
        </div>
      </H>
    </>
  );
};

// ---------- sol1-answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const full = f >= s(1, 0.72);
  const chip = (txt: string, x: number, t: number) => (
    <H t={t}>
      <div style={{ position: 'absolute', left: x, top: 200, background: 'rgba(33,196,93,0.18)', border: `5px solid ${OK}`, borderRadius: 26, padding: '8px 44px', fontSize: 110, fontWeight: 900 }}>{txt}</div>
    </H>
  );
  return (
    <>
      <Tag x={960} y={140} t={0} size={50} color={C.muted} center>every n that works</Tag>
      {chip('1', 480, s(0, 0.45))}
      {chip('20', 760, s(0, 0.6))}
      {chip('2025', 1090, s(0, 0.75))}
      <H t={s(1, 0.12)}>
        <Tx x={960} y={430} tex={full ? '1+20+2025=2046' : '1+20+2025=\\phantom{2046}'} size={112} center />
      </H>
      <H t={s(1, 0.88)}>
        <div style={{ position: 'absolute', left: 960, top: 620, transform: 'translateX(-50%)', background: OK, color: '#fff', borderRadius: 999, padding: '10px 70px', fontSize: 110, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>E · 2046</div>
      </H>
      <Chime at={at(scene, 1, 0.97)} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const out = s(6, 0.0);
  const NN = '{\\color{#7b61ff}n^2}';
  return (
    <>
      <Tag x={80} y={140} t={s(1, 0.1)} out={out} size={48} color={C.muted}>dividing by n² + 1</Tag>
      <Tag x={1400} y={140} t={s(5, 0.1)} out={out} size={52} color={VIO}>2 quick moves</Tag>
      <H t={s(1, 0.3)} out={out}>
        <Tx x={960} y={250} tex="n^2+1\;\to\;\text{remainder }0" size={84} center />
      </H>
      <H t={s(2, 0.15)} out={Math.min(out, s(2, 0.5))}>
        <Tx x={960} y={390} tex={NN} size={92} center />
      </H>
      <H t={s(2, 0.5)} out={out}>
        <Tx x={960} y={390} tex={`${NN}\\;\\to\\;${AMBT('-1')}`} size={92} center />
      </H>
      <H t={s(3, 0.05)} out={Math.min(out, s(3, 0.5))}>
        <Tx x={960} y={540} tex="n^3=n\cdot n^2" size={80} center />
      </H>
      <H t={s(3, 0.5)} out={out}>
        <Tx x={960} y={540} tex={`n^3=n\\cdot n^2\\;\\to\\;n\\cdot(-1)=${AMBT('-n')}`} size={80} center />
      </H>
      <H t={s(4, 0.2)} out={out}>
        <Box x={330} y={680} w={1260} h={120} tex={`n^3+2025\\;\\to\\;${AMBT('2025-n')}`} size={80} border={GRN} />
      </H>
      <Card x={260} y={330} w={1400} size={74} t={s(6, 0.25)} border={VIO} center>
        short divisor, high power <span style={{ color: VIO }}>→ swap</span>
      </Card>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const T: React.FC<{ x: number; y: number; t: number; head: string; children: React.ReactNode }> = ({ x, y, t, head, children }) => (
    <Card x={x} y={y} w={860} t={t} border={RED} size={56}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, minHeight: 130 }}>
        <div style={{ fontSize: 76, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{head}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>{children}</div>
      </div>
    </Card>
  );
  return (
    <>
      <T x={80} y={130} t={s(0, 0.1)} head="A 20">
        <Dash w={70} /><Tex tex="+20+" size={64} /><Dash w={70} />
      </T>
      <T x={980} y={130} t={s(1, 0.1)} head="B 21">
        <Tex tex="1+20+" size={64} /><Dash />
      </T>
      <T x={80} y={390} t={s(2, 0.1)} head="C 2025">
        <span style={{ fontSize: 48 }}>only the zero case</span>
      </T>
      <T x={980} y={390} t={s(3, 0.1)} head="D 2045">
        <Dash w={70} /><Tex tex="+20+2025" size={64} />
      </T>
      <Card x={80} y={650} w={1760} t={s(4, 0.1)} border={OK} size={52}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, whiteSpace: 'nowrap' }}>
          <Tex tex="E\;\;1+20+2025=2046" size={68} color={OK} />
          <span style={{ fontSize: 46 }}>zero leftover counts · test small n</span>
        </div>
      </Card>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 230, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: C.card, borderRadius: 36, padding: '30px 70px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
        <Tex tex="(n^3+21)\div(n^2+1)" size={124} />
      </div>
      <Tag x={960} y={480} t={s(0, 0.4)} size={70} color={VIO} center>sum of all positive n?</Tag>
    </>
  );
};

// ---------- variant-solve ----------
const VSolve: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sum = f >= s(5, 0.55);
  const row = (y: number, tex: string, ok: boolean, t: number) => (
    <H t={t}>
      <div style={{ position: 'absolute', left: 1230, top: y, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={60} color={ok ? OK : RED} />
        <Mk ok={ok} size={52} />
      </div>
    </H>
  );
  return (
    <>
      <H t={s(0, 0.4)}>
        <Box x={80} y={120} w={620} h={100} tex="n^2+1\mid 21-n" size={64} border={GRN} />
      </H>
      <H t={s(1, 0.2)}>
        <div style={{ position: 'absolute', left: 100, top: 270, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
          <Tex tex="n=21" size={84} color={OK} />
          <Mk ok size={60} />
          <span style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>zero leftover</span>
        </div>
      </H>
      <H t={s(2, 0.3)}>
        <Tx x={100} y={400} tex="n^2+1\le21-n\;\Rightarrow\;n\le4" size={68} />
      </H>
      <H t={s(2, 0.7)}>
        <Tx x={100} y={500} tex="n=5:\;26>16" size={60} color={RED} />
      </H>
      {row(250, 'n=1:\\;2\\mid20', true, s(3, 0.25))}
      {row(370, 'n=2:\\;5\\nmid19', false, s(3, 0.5))}
      {row(490, 'n=3:\\;10\\nmid18', false, s(3, 0.76))}
      {row(610, 'n=4:\\;17\\mid17', true, s(4, 0.05))}
      <H t={s(4, 0.5)}>
        <Tx x={100} y={620} tex="n=1,\;4,\;21" size={84} color={OK} />
      </H>
      <H t={s(5, 0.05)}>
        <Tx x={100} y={740} tex={sum ? '1+4+21=26' : '1+4+21=\\phantom{26}'} size={96} />
      </H>
      <Chime at={at(scene, 5, 0.92)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const lit = ease(f, s(0, 0.5), 14);
  const out = s(1, 0);
  return (
    <>
      <H t={0} out={out}>
        <Tx x={960} y={150} tex={DIV} size={96} center />
        <div style={{ position: 'absolute', left: 330, top: 380, background: VIO, color: '#fff', borderRadius: 999, padding: '16px 52px', fontSize: 70, fontWeight: 900, opacity: 1 - 0.55 * lit }}>under 50</div>
        <div style={{ position: 'absolute', left: 1030, top: 380, background: OK, color: '#fff', borderRadius: 999, padding: '16px 52px', fontSize: 70, fontWeight: 900, transform: `scale(${1 + 0.1 * lit})`, boxShadow: `0 0 ${50 * lit}px rgba(33,196,93,0.7)` }}>over 2000</div>
      </H>
      <H t={s(0, 0.55)} out={out}>
        <Tx x={960} y={560} tex="n=2025" size={150} center color={OK} />
      </H>
      <Card x={210} y={200} w={1500} size={62} t={s(1, 0.1)} border={GRN}>
        take out copies of the divisor → <span style={{ color: AMB }}>leftover</span>
      </Card>
      <Card x={210} y={420} w={1500} size={62} t={s(2, 0.1)} border={VIO}>
        nonzero leftover ≥ divisor · <span style={{ color: OK }}>zero leftover counts</span>
      </Card>
      <SignOff start={at(scene, 3, 0.1)} text="You've got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-idea': Idea,
  'sol1-subtract': Subtract,
  'sol1-zero': Zero,
  'sol1-bound': Bound,
  'sol1-scan': Scan,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-solve': VSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the division card, "n = ?" tag. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Under 50?', <span key="g" style={{ color: GRN }}>Guess!</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', background: C.card, borderRadius: 36, padding: '30px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
      <Tex tex="(n^3+2025)" size={104} />
      <Tex tex="\div\,(n^2+1)" size={104} />
      <div style={{ marginTop: 16, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 44px', fontSize: 84, fontWeight: 900 }}>n = ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
