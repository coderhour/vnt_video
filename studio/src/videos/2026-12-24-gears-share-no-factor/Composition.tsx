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

export const SLUG = '2026-12-24-gears-share-no-factor';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const BLU = '#3b82f6'; // leftover 91
const VIO = '#7b61ff'; // multiples of 7
const OK = C.green;
const RED = C.red;
const AMB = '#f59e0b'; // multiples of 13
const INK = C.ink;
const T = String.raw;

const col = (c: string, t: string) => T`{\color{${c}}${t}}`;
const cB = (t: string) => col(BLU, t);
const c7 = (t: string) => col(VIO, t);
const c13 = (t: string) => col(AMB, t);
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


// ---------- gears ----------
const GEAR_PTS = (teeth: number, r: number, off: number) => {
  const p = 360 / teeth;
  const pts: string[] = [];
  const pt = (a: number, rad: number) => `${(rad * Math.cos((a * Math.PI) / 180)).toFixed(1)},${(rad * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
  for (let k = 0; k < teeth; k++) {
    const a = off + k * p;
    pts.push(pt(a - 0.32 * p, r - 26), pt(a - 0.17 * p, r + 26), pt(a + 0.17 * p, r + 26), pt(a + 0.32 * p, r - 26), pt(a + 0.5 * p, r - 26));
  }
  return pts.join(' ');
};
/** One gear: teeth*26 pitch radius, tooth 0 (coloured) at angle `off` + rotation. Centre (cx, cy). */
const Gear: React.FC<{ teeth: number; cx: number; cy: number; rot: number; off: number; fill: string; hot: string }> = ({ teeth, cx, cy, rot, off, fill, hot }) => {
  const r = 26 * teeth;
  const p = 360 / teeth;
  const tooth = (a: number) => {
    const pt = (aa: number, rad: number) => `${(rad * Math.cos((aa * Math.PI) / 180)).toFixed(1)},${(rad * Math.sin((aa * Math.PI) / 180)).toFixed(1)}`;
    return [pt(a - 0.32 * p, r - 26), pt(a - 0.17 * p, r + 26), pt(a + 0.17 * p, r + 26), pt(a + 0.32 * p, r - 26)].join(' ');
  };
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      <polygon points={GEAR_PTS(teeth, r, off)} fill={fill} stroke={hot} strokeWidth={5} strokeLinejoin="round" />
      <polygon points={tooth(off)} fill={hot} stroke={hot} strokeWidth={5} strokeLinejoin="round" />
      <circle r={r - 70} fill={C.bg} stroke={hot} strokeWidth={4} opacity={0.9} />
    </g>
  );
};
const S_CX = 560;
const B_CX = 1054;
const G_CY = 470;
/** Two meshed gears, 7 and 12 teeth. t = frames of turning. */
const GearPair: React.FC<{ t: number; vb?: string; w?: number; h?: number; hubs?: React.ReactNode; style?: React.CSSProperties }> = ({ t, vb = '0 0 1920 1080', w = 1920, h = 1080, hubs, style }) => {
  const a = 1.2 * t; // small gear degrees
  return (
    <svg width={w} height={h} viewBox={vb} style={{ position: 'absolute', ...style }}>
      <Gear teeth={7} cx={S_CX} cy={G_CY} rot={a} off={0} fill="rgba(123,97,255,0.22)" hot={VIO} />
      <Gear teeth={12} cx={B_CX} cy={G_CY} rot={-a * (7 / 12)} off={15} fill="rgba(12,194,129,0.2)" hot={GRN} />
      {hubs}
    </svg>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <GearPair t={f} />
      <div style={{ position: 'absolute', left: S_CX - 150, top: G_CY - 28, width: 300, textAlign: 'center', fontSize: 50, fontWeight: 900, color: VIO, lineHeight: 1.1 }}>
        7 teeth
      </div>
      <div style={{ position: 'absolute', left: B_CX - 150, top: G_CY - 60, width: 300, textAlign: 'center', fontSize: 52, fontWeight: 900, color: GRN, lineHeight: 1.1 }}>12 teeth</div>
      <H t={s(1, 0.05)}>
        <Tx x={S_CX} y={G_CY + 225} tex={T`n^2+n+1`} size={64} color={VIO} center />
        <Tx x={B_CX} y={G_CY + 40} tex={T`n+10`} size={64} color={GRN} center />
      </H>
      <Card x={1430} y={170} w={440} size={44} t={s(0, 0.45)} border={OK}>
        No shared factor: <span style={{ color: OK }}>every pair of teeth meets</span>
      </Card>
      <Pill x={1430} y={470} t={s(1, 0.3)} color={VIO} size={60}>n = 2</Pill>
    </>
  );
};

// ---------- choices ----------
const CH = [780, 791, 857, 909, 923];
const CG = 24;
const ChoiceRow: React.FC<{ x: number; y: number; cw?: number; size?: number; start?: (i: number) => number; lit?: { i: number; t: number; out?: number; color: string }[] }> = ({ x, y, cw = 280, size = 64, start = () => 0, lit = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: CG }}>
      {CH.map((c, i) => {
        const l = lit.find((q) => q.i === i && f >= q.t && (q.out === undefined || f < q.out));
        return (
          <div key={i} style={{ width: cw, boxSizing: 'border-box', textAlign: 'center', ...fadeUp(f, start(i), 10), background: l ? `${l.color}22` : C.card, border: `5px solid ${l ? l.color : 'transparent'}`, borderRadius: 26, padding: `${size * 0.16}px 0`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.6, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; texSize?: number; nT?: number; gcdT?: number; range?: number; k?: number }> = ({ x, y, w, size = 52, texSize = 76, nT = 1e6, gcdT = 1e6, range = 1000, k = 10 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    <div>
      For how many integers <i>n</i> with{' '}
      <Mark on={nT}>
        <Tex tex={T`1\le n\le ${range}`} size={size * 1.05} />
      </Mark>{' '}
      is
    </div>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 8, whiteSpace: 'nowrap' }}>
      <Mark on={gcdT}>
        <Tex tex={T`\gcd\big(\,n^2+n+1,\ n+${k}\,\big)=1\,?`} size={texSize} />
      </Mark>
    </div>
  </div>
);

const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={0}>
        <QCard x={110} y={140} w={1700} nT={s(1, 0.55)} gcdT={s(2, 0.4)} />
      </H>
      <ChoiceRow x={212} y={560} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <H t={s(0, 0.02)}>
        <div style={{ position: 'absolute', left: 150, top: 120, background: C.card, borderRadius: 28, padding: '12px 34px', whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          <Tex tex={T`\gcd = 1`} size={84} />
          <span style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginLeft: 30 }}>no shared factor above 1</span>
        </div>
      </H>
      <TS x={100} y={290} size={62} steps={[[s(1, 0.1), T`n=2:\quad 2^2+2+1=7,\quad 2+10=12`]]} />
      <TS x={100} y={385} size={62} steps={[[s(1, 0.55), T`\gcd(7,\ 12)=1`]]} color={OK} />
      <MkAt x={700} y={385} ok t={s(1, 0.7)} size={64} />
      <TS x={100} y={540} size={62} steps={[[s(2, 0.1), T`n=4:\quad 4^2+4+1=21,\quad 4+10=14`]]} />
      <TS x={100} y={635} size={62} steps={[[s(2, 0.45), T`21=7\times 3,\quad 14=7\times 2\ \Rightarrow\ \gcd=7`]]} color={RED} />
      <MkAt x={1450} y={635} ok={false} t={s(2, 0.7)} size={64} />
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
    <QCard x={70} y={150} w={1300} size={42} texSize={60} range={100} k={5} />
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
  </>
);

// ---------- sol1-product ----------
const BoxId: React.FC<{ x: number; y: number; size?: number; t?: number; glow?: number }> = ({ x, y, size = 76, t = 0, glow }) => (
  <Box x={x} y={y} tex={T`n^2+n+1=(n+10)(n-9)+${cB('91')}`} color={OK} size={size} t={t} glow={glow} />
);
const Sol1Product: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tx x={100} y={130} tex={T`\text{goal: } n^2+n+1`} size={72} />
      <H t={s(0, 0.45)}>
        <div style={{ position: 'absolute', left: 900, top: 120, background: C.card, border: `6px solid ${GRN}`, borderRadius: 24, padding: '2px 34px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
          <Tex tex={T`n+10`} size={72} color={GRN} />
        </div>
      </H>
      <TS x={100} y={270} size={72} steps={[[s(1, 0.5), T`(n+10)(n-9)`]]} />
      <TS
        x={100}
        y={385}
        size={72}
        steps={[
          [s(1, 0.7), T`=n^2+${cOK('10n-9n')}${col(C.muted, '-90')}`],
          [s(1, 0.93), T`=n^2+${cOK('n')}${col(C.muted, '-90')}`],
          [s(2, 0.55), T`=n^2+n${cR('-90')}`],
        ]}
      />
      <Pill x={1000} y={400} t={s(3, 0.45)} color={BLU} size={60}>+ 91</Pill>
      <BoxId x={100} y={560} t={s(3, 0.65)} glow={s(3, 0.7)} />
    </>
  );
};

// ---------- sol1-picture ----------
const Sol1Picture: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const dot = (x: number, y: number, c: string, k: string) => <circle key={k} cx={x} cy={y} r={9} fill={c} />;
  const main: React.ReactNode[] = [];
  for (let r = 0; r < 11; r++) for (let c = 0; c < 30; c++) main.push(dot(160 + c * 28, 270 + r * 28, GRN, `m${r}-${c}`));
  const left: React.ReactNode[] = [];
  for (let i = 0; i < 91; i++) left.push(dot(160 + (i % 30) * 28, 600 + Math.floor(i / 30) * 28, BLU, `l${i}`));
  return (
    <>
      <Tx x={100} y={110} tex={T`n=20:\quad 20^2+20+1=421`} size={64} />
      <Tx x={1300} y={110} tex={T`20+10=30`} size={64} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <g opacity={ease(f, s(1, 0.1), 14)}>{main}</g>
        <g opacity={ease(f, s(1, 0.62), 14)}>{left}</g>
      </svg>
      <Tag x={566} y={210} t={s(1, 0.12)} size={44} color={GRN} center>30</Tag>
      <Tag x={90} y={390} t={s(1, 0.12)} size={44} color={GRN}>11</Tag>
      <TS x={1050} y={330} size={64} steps={[[s(1, 0.4), T`11\times 30=330`]]} />
      <Tag x={1050} y={600} t={s(1, 0.65)} size={48} color={BLU}>91 left over</Tag>
      <TS x={1050} y={480} size={64} steps={[[s(1, 0.82), T`421=30\times 11+${cB('91')}`]]} />
      <MkAt x={1760} y={480} ok t={s(1, 0.92)} size={64} />
    </>
  );
};

// ---------- sol1-key ----------
const Sol1Key: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <BoxId x={100} y={120} size={56} />
      <TS x={100} y={270} size={64} steps={[[s(0, 0.15), T`d\mid n+10`]]} out={s(2, 0.2)} />
      <Tag x={560} y={285} t={s(0, 0.3)} size={44} color={C.muted} out={s(2, 0.2)}>d divides n + 10</Tag>
      <TS x={100} y={380} size={64} steps={[[s(0, 0.6), T`d\mid (n+10)(n-9)`]]} out={s(1, 0.05)} />
      <Tag x={900} y={395} t={s(0, 0.75)} size={44} color={C.muted} out={s(1, 0.05)}>d divides this too</Tag>
      <TS x={100} y={400} size={66} steps={[[s(1, 0.4), T`d\mid n^2+n+1\ \iff\ d\mid ${cB('91')}`]]} out={s(2, 0.2)} />
      <TS
        x={100}
        y={310}
        size={66}
        steps={[
          [s(2, 0.3), T`\gcd(n^2+n+1,\ n+10)`],
          [s(2, 0.62), T`\gcd(n^2+n+1,\ n+10)=\gcd(${cB('91')},\ n+10)`],
        ]}
      />
      <TS x={100} y={440} size={72} steps={[[s(3, 0.4), T`91=${c7('7')}\times ${c13('13')}`]]} />
      <Card x={100} y={570} w={1500} size={46} t={s(4, 0.35)} border={RED}>
        <span style={{ color: RED }}>bad:</span> <span style={{ color: VIO }}>7</span> or <span style={{ color: AMB }}>13</span> divides n + 10
      </Card>
      <Card x={100} y={690} w={1500} size={46} t={s(4, 0.7)} border={OK}>
        <span style={{ color: OK }}>good:</span> everything else
      </Card>
    </>
  );
};

// ---------- sol1-count ----------
const SX = (m: number) => 160 + 1.6 * (m - 11);
const Sol1Count: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const bar = ease(f, s(0, 0.2), 18);
  const marker = (m: number, label: string, t: number, out: number | undefined, c: string) => (
    <H t={t} out={out}>
      <div style={{ position: 'absolute', left: SX(m) - 4, top: 232, width: 8, height: 78, background: c, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: SX(m) - 70, top: 182, width: 140, textAlign: 'center', fontSize: 40, fontWeight: 900, color: c }}>{label}</div>
    </H>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 250, width: 1598 * bar, height: 60, borderRadius: 14, background: 'rgba(60,131,246,0.2)', border: `5px solid ${BLU}`, boxSizing: 'border-box' }} />
      <Tag x={330} y={175} t={s(0, 0.2)} size={44} color={BLU}>n + 10</Tag>
      <Tag x={160} y={322} t={s(0, 0.4)} size={42} color={INK} center>11</Tag>
      <Tag x={1758} y={322} t={s(0, 0.55)} size={42} color={INK} center>1010</Tag>
      <TS x={100} y={395} size={56} steps={[[s(0, 0.75), T`n:\ 1\to 1000`]]} />
      {marker(1008, '1008', s(1, 0.55), s(3, 0.1), VIO)}
      {marker(1001, '1001', s(3, 0.6), undefined, AMB)}
      <TS x={100} y={480} size={64} steps={[[s(1, 0.3), T`${c7('7')}\times 144=1008`]]} />
      <H t={s(2, 0.12)}>
        <div style={{ position: 'absolute', left: SX(7) - 18, top: 182, fontSize: 44, fontWeight: 900, color: VIO }}>
          7
          <div style={{ position: 'absolute', left: -8, top: 28, width: 48, height: 7, background: RED, borderRadius: 4, transform: 'rotate(-35deg)' }} />
        </div>
      </H>
      <TS x={900} y={480} size={64} steps={[[s(2, 0.55), T`144-1=143`]]} />
      <TS x={100} y={595} size={64} steps={[[s(3, 0.35), T`${c13('13')}\times 77=1001`]]} />
      <Tag x={900} y={608} t={s(3, 0.75)} size={44} color={C.muted}>13 ≥ 11, so all fit</Tag>
      <Card x={100} y={715} w={760} size={46} t={s(2, 0.85)} border={VIO}>
        multiples of <span style={{ color: VIO }}>7</span>: <b>143</b>
      </Card>
      <Card x={920} y={715} w={800} size={46} t={s(3, 0.92)} border={AMB}>
        multiples of <span style={{ color: AMB }}>13</span>: <b>77</b>
      </Card>
    </>
  );
};

// ---------- Venn ----------
const Venn: React.FC<{ cx: number; cy: number; r: number; d: number; id: string; lens?: number; fillL?: number; fillR?: number }> = ({ cx, cy, r, d, id, lens = 0, fillL = 0.2, fillR = 0.2 }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
    <defs>
      <clipPath id={id}>
        <circle cx={cx - d / 2} cy={cy} r={r} />
      </clipPath>
    </defs>
    <circle cx={cx - d / 2} cy={cy} r={r} fill={VIO} fillOpacity={fillL} stroke={VIO} strokeWidth={6} />
    <circle cx={cx + d / 2} cy={cy} r={r} fill={AMB} fillOpacity={fillR} stroke={AMB} strokeWidth={6} />
    <g clipPath={`url(#${id})`}>
      <circle cx={cx + d / 2} cy={cy} r={r} fill={BLU} fillOpacity={0.55 * lens} />
    </g>
  </svg>
);

const Sol1Overlap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const lens = ease(f, s(0, 0.5), 14);
  const num = (x: number, y: number, v: string, c: string, t: number, size = 64) => (
    <Tag x={x} y={y} t={t} size={size} color={c} center>{v}</Tag>
  );
  const bT = s(3, 0.72);
  const bp = Math.min(1, Math.max(0, (f - bT) / 10));
  return (
    <>
      <Venn cx={690} cy={520} r={240} d={320} id="lens1" lens={1.6 * lens} />
      {num(430, 125, 'multiples of 7', VIO, 0, 48)}
      {num(950, 125, 'multiples of 13', AMB, 0, 48)}
      <Tag x={690} y={778} t={s(0, 0.55)} size={44} color={BLU} center>middle: multiples of 91</Tag>
      {num(690, 476, '11', '#fff', s(1, 0.55), 76)}
      {num(430, 188, '143', VIO, s(1, 0.7))}
      {num(950, 188, '77', AMB, s(1, 0.75))}
      <TS x={1200} y={230} size={62} steps={[[s(1, 0.2), T`${cB('91')}\times 11=1001`]]} />
      <Tag x={1200} y={330} t={s(1, 0.4)} size={44} color={BLU}>11 counted twice</Tag>
      <TS x={1200} y={430} size={62} steps={[[s(2, 0.45), T`143+77-11=209`]]} color={RED} />
      <TS x={1200} y={560} size={62} steps={[[s(3, 0.35), T`1000-209=791`]]} color={OK} />
      {bp > 0 && (
        <div style={{ position: 'absolute', left: 1200, top: 690, background: OK, color: '#fff', borderRadius: 999, padding: '4px 54px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${0.6 + 0.4 * bp})`, opacity: bp, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>B) 791</div>
      )}
      <Chime at={s(3, 0.95)} />
      <Confetti x={1500} y={740} start={bT} seed={7} />
    </>
  );
};

// ---------- sol2-zero ----------
const Sol2Zero: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TS x={100} y={150} size={80} steps={[[s(0, 0.5), T`n+10=0\ \Rightarrow\ n=-10`]]} />
      <TS
        x={100}
        y={310}
        size={76}
        steps={[
          [s(1, 0.15), T`(-10)^2+(-10)+1`],
          [s(1, 0.55), T`(-10)^2+(-10)+1=100-10+1=${cB('91')}`],
        ]}
      />
      <TS
        x={100}
        y={480}
        size={72}
        steps={[
          [s(2, 0.3), T`n^2+n+1=\underbrace{(n+10)}_{0}(n-9)+${cB('91')}`],
          [s(2, 0.8), T`n^2+n+1=\underbrace{0\cdot(n-9)}_{0}+${cB('91')}`],
        ]}
      />
    </>
  );
};

// ---------- sol2-loop ----------
const CELL = 80;
const BX = 140;
const BY = 200;
const Sol2Loop: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const cells = [];
  for (let m = 11; m <= 101; m++) {
    const idx = m - 11;
    const r = Math.floor(idx / 13);
    const c = idx % 13;
    const b7 = m % 7 === 0;
    const b13 = m % 13 === 0;
    const bad = b7 || b13;
    const tIn = s(0, 0.12 + (idx / 91) * 0.5);
    const t7 = b7 ? s(1, 0.05 + 0.3 * (m / 101)) : 1e9;
    const t13 = b13 ? s(1, 0.6 + 0.3 * (m / 101)) : 1e9;
    const tG = s(2, 0.78);
    const on7 = f >= t7;
    const on13 = f >= t13;
    let bg: string = C.card;
    if (on7 && on13) bg = `linear-gradient(135deg, ${VIO} 50%, ${AMB} 50%)`;
    else if (on7) bg = VIO;
    else if (on13) bg = AMB;
    else if (!bad && f >= tG) bg = OK;
    const white = bg !== C.card;
    const both = b7 && b13 && f >= s(2, 0.1);
    cells.push(
      <div key={m} style={{ position: 'absolute', left: BX + c * CELL, top: BY + r * CELL, width: CELL - 6, height: CELL - 6, boxSizing: 'border-box', borderRadius: 14, background: bg, border: `3px solid ${both ? C.ink : white ? 'transparent' : C.line}`, color: white ? '#fff' : INK, fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, tIn, 8), boxShadow: both ? '0 0 24px rgba(51,51,51,0.5)' : undefined }}>
        {m}
      </div>,
    );
  }
  return (
    <>
      <H t={s(0, 0.05)}>
        <div style={{ position: 'absolute', left: BX + 22, top: BY + 22, width: 13 * CELL, height: 7 * CELL, borderRadius: 18, background: 'rgba(60,131,246,0.08)', border: `4px solid ${C.line}` }} />
        <div style={{ position: 'absolute', left: BX + 44, top: BY + 44, width: 13 * CELL, height: 7 * CELL, borderRadius: 18, background: 'rgba(60,131,246,0.05)', border: `4px solid ${C.line}` }} />
      </H>
      <Tag x={BX} y={120} t={s(0, 0.05)} size={46} color={BLU}>n + 10</Tag>
      {cells}
      <Tag x={1290} y={200} t={s(0, 0.6)} size={44} color={C.muted} w={560}>same pattern in every loop of 91</Tag>
      <Tag x={1290} y={320} t={s(1, 0.4)} size={52} color={VIO}>13 multiples of 7</Tag>
      <Tag x={1290} y={400} t={s(1, 0.9)} size={52} color={AMB}>7 multiples of 13</Tag>
      <TS x={1270} y={470} size={58} steps={[[s(2, 0.45), T`13+7-1=19`]]} color={RED} />
      <Tag x={1270} y={545} t={s(2, 0.5)} size={42} color={RED}>bad numbers in one loop</Tag>
      <TS x={1270} y={640} size={58} steps={[[s(2, 0.8), T`91-19=72`]]} color={OK} />
      <Tag x={1270} y={715} t={s(2, 0.82)} size={42} color={OK}>good numbers in one loop</Tag>
    </>
  );
};

// ---------- sol2-count ----------
const Sol2Count: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const BW = 140;
  const x0 = 100;
  const EX = 44;
  const drop = ease(f, s(3, 0.15), 14);
  const blocks = [];
  for (let i = 0; i < 11; i++) {
    const ex = i === 10 ? EX : 0; // the 11th loop holds the extra cell at its right edge
    const good = f >= s(1, 0.05 + i * 0.03);
    const c = good ? OK : BLU;
    blocks.push(
      <div key={i} style={{ position: 'absolute', left: x0 + i * (BW + 8), top: 250, width: BW - ex * drop, paddingRight: ex * (1 - drop), height: 110, boxSizing: 'border-box', borderRadius: 18, background: `${c}22`, border: `5px solid ${c}`, color: c, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s(0, 0.1 + i * 0.04), 8) }}>
        {good ? (ex && f >= s(3, 0.15) ? '71' : '72') : '91'}
      </div>,
    );
  }
  const exX = x0 + 10 * (BW + 8) + BW - EX;
  const goodX = f >= s(2, 0.3);
  return (
    <>
      {blocks}
      <H t={s(0, 0.55)}>
        <div style={{ position: 'absolute', left: exX, top: 250 + 120 * drop, width: EX, height: 110, boxSizing: 'border-box', borderRadius: 10, background: goodX ? 'rgba(33,196,93,0.25)' : 'rgba(239,67,67,0.2)', border: `5px solid ${goodX ? OK : RED}`, opacity: 1 - drop }} />
      </H>
      <Tag x={exX + EX / 2} y={375} t={s(0, 0.6)} out={s(2, 0.05)} size={38} color={RED} center>1 too many</Tag>
      <Tag x={exX + EX / 2} y={375} t={s(2, 0.12)} out={s(3, 0.1)} size={40} color={OK} center>1011</Tag>
      <TS x={100} y={440} size={64} steps={[[s(0, 0.7), T`11\times 91=1001`]]}  out={s(4, 0.05)} />
      <TS x={1000} y={440} size={64} steps={[[s(1, 0.5), T`11\times 72=792`]]} color={OK}  out={s(4, 0.05)} />
      <TS x={100} y={530} size={60} steps={[[s(2, 0.4), T`1011=${c7('7')}\times 144+3`]]}  out={s(4, 0.05)} />
      <TS x={100} y={620} size={60} steps={[[s(2, 0.7), T`1011=${c13('13')}\times 77+10`]]}  out={s(4, 0.05)} />
      <MkAt x={900} y={575} ok t={s(2, 0.88)} size={64} out={s(4, 0.05)} />
      <TS x={100} y={715} size={68} steps={[[s(3, 0.4), T`792-1=791`]]} color={OK}  out={s(4, 0.05)} />
      <MkAt x={640} y={720} ok t={s(3, 0.65)} size={60} out={s(4, 0.05)} />
      <Chime at={s(3, 0.95)} />
      <Card x={100} y={500} w={1500} size={50} t={s(4, 0.3)} border={VIO}>
        <span style={{ color: VIO }}>Lists:</span> any range
      </Card>
      <Card x={100} y={640} w={1500} size={50} t={s(4, 0.55)} border={AMB}>
        <span style={{ color: AMB }}>Loops:</span> range close to whole loops (1000 ≈ 11 × 91)
      </Card>
    </>
  );
};

// ---------- traps ----------
const MiniVenn: React.FC<{ cx: number; cy: number; hollowL?: boolean; hollowR?: boolean; lens?: number; id: string }> = ({ cx, cy, hollowL, hollowR, lens = 0, id }) => (
  <Venn cx={cx} cy={cy} r={130} d={170} id={id} lens={lens} fillL={hollowL ? 0 : 0.25} fillR={hollowR ? 0 : 0.25} />
);
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const gC = s(2, 0);
  const gE = s(3, 0);
  const gD = s(4, 0);
  const lit = [
    { i: 0, t: 0, out: gC, color: RED },
    { i: 2, t: gC, out: gE, color: RED },
    { i: 4, t: gE, out: gD, color: RED },
    { i: 3, t: gD, color: RED },
  ];
  const lensA = ease(f, s(1, 0.15), 12);
  return (
    <>
      <ChoiceRow x={104} y={125} cw={300} size={56} lit={lit} />
      {/* A */}
      <TS x={100} y={270} size={80} steps={[[s(0, 0.55), T`1000-143-77=780`]]} color={RED} out={gC} />
      <H t={s(1, 0.05)} out={gC}>
        <MiniVenn cx={330} cy={560} id="ta" lens={lensA} />
      </H>
      <Tag x={100} y={730} t={s(1, 0.2)} out={gC} size={46} color={BLU}>the middle: removed twice</Tag>
      <TS x={780} y={500} size={88} steps={[[s(1, 0.65), T`780+11=791`]]} color={OK} out={gC} />
      {/* C */}
      <TS x={100} y={270} size={80} steps={[[gC + 20, T`1000-143=857`]]} color={RED} out={gE} />
      <H t={gC + 30} out={gE}>
        <MiniVenn cx={330} cy={560} hollowR id="tc" />
      </H>
      <Tag x={780} y={520} t={s(2, 0.7)} out={gE} size={56} color={AMB}>13 forgotten</Tag>
      {/* E */}
      <TS x={100} y={270} size={80} steps={[[gE + 20, T`1000-77=923`]]} color={RED} out={gD} />
      <H t={gE + 30} out={gD}>
        <MiniVenn cx={330} cy={560} hollowL id="te" />
      </H>
      <Tag x={780} y={520} t={s(3, 0.7)} out={gD} size={56} color={VIO}>7 forgotten</Tag>
      {/* D */}
      <TS x={100} y={270} size={80} steps={[[s(4, 0.6), T`1000-91=909`]]} color={RED} />
      <H t={s(5, 0.3)}>
        <div style={{ position: 'absolute', left: 100, top: 480, display: 'flex', alignItems: 'center', gap: 40 }}>
          <div style={{ background: C.card, border: `6px solid ${BLU}`, borderRadius: 26, padding: '12px 36px', fontSize: 56, fontWeight: 900, color: BLU, whiteSpace: 'nowrap' }}>91 = leftover</div>
          <div style={{ fontSize: 100, fontWeight: 900, color: RED }}>≠</div>
          <div style={{ background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '12px 36px', fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>bad numbers = 209</div>
        </div>
      </H>
    </>
  );
};

// ---------- variant ----------
const VariantQ: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <H t={0}>
      <QCard x={110} y={200} w={1700} range={100} k={5} nT={s(0, 0.7)} gcdT={s(1, 0.4)} />
    </H>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const bT = s(4, 0.75);
  return (
    <>
      <TS x={100} y={130} size={64} steps={[[s(0, 0.4), T`(-5)^2+(-5)+1=25-5+1=21=${col(AMB, '3')}\times ${c7('7')}`]]} />
      <TS x={100} y={250} size={64} steps={[[s(1, 0.4), T`n+5:\ 6\to 105`]]} />
      <TS
        x={100}
        y={370}
        size={64}
        steps={[
          [s(2, 0.15), T`105\div 3=35`],
          [s(2, 0.7), T`35-1=34`],
        ]}
      />
      <Tag x={760} y={385} t={s(2, 0.45)} size={44} color={RED}>3 is below 6</Tag>
      <TS x={100} y={490} size={64} steps={[[s(3, 0.2), T`105\div 7=15\qquad 105\div 21=5`]]} />
      <TS x={100} y={610} size={64} steps={[[s(4, 0.3), T`34+15-5=44`]]} color={RED} />
      <TS x={100} y={720} size={72} steps={[[s(4, 0.6), T`100-44=56`]]} color={OK} />
      {f >= bT && <Confetti x={1560} y={560} start={bT} seed={5} />}
      <AnswerBadge x={1560} y={560} start={bT} value="56" />
      <Chime at={s(4, 0.95)} />
    </>
  );
};
const AnswerBadge: React.FC<{ x: number; y: number; start: number; value: string }> = ({ x, y, start, value }) => {
  const f = useCurrentFrame();
  const p = Math.min(1, Math.max(0, (f - start) / 10));
  return p <= 0 ? null : (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${0.6 + 0.4 * p})`, opacity: p, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <H out={s(1, 0.05)}>
        <GearPair t={f} vb="340 120 1070 700" w={1070 * 0.3} h={700 * 0.3} style={{ left: 1450, top: 300, opacity: 0.35 }} />
      </H>
      <TS x={100} y={150} size={74} steps={[[s(0, 0.3), T`\gcd(n^2+n+1,\ n+10)\ \to\ \gcd(${cB('91')},\ n+10)`]]} />
      <H t={s(1, 0.1)}>
        <MiniVenn cx={420} cy={560} lens={1} id="trc" />
      </H>
      <Card x={890} y={500} w={980} size={50} t={s(1, 0.35)} border={OK}>
        add the lists, <span style={{ color: RED }}>subtract the overlap</span>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

// ---------- sol1 picks ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-product': Sol1Product,
  'sol1-picture': Sol1Picture,
  'sol1-key': Sol1Key,
  'sol1-count': Sol1Count,
  'sol1-overlap': Sol1Overlap,
  'sol2-zero': Sol2Zero,
  'sol2-loop': Sol2Loop,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: VariantQ,
  try2: Pause2,
  'variant-sol': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two meshed gears (7 and 12 teeth) with their labels. No answer, no 91, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Do They</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Mesh?</span>]}>
    <GearPair
      t={0}
      vb="340 120 1070 700"
      w={600}
      h={392}
      style={{ position: 'relative' }}
      hubs={
        <>
          <text x={S_CX} y={G_CY + 310} textAnchor="middle" fontSize={104} fontWeight={900} fill={VIO} fontFamily="Nunito, sans-serif">n²+n+1</text>
          <text x={B_CX} y={G_CY + 34} textAnchor="middle" fontSize={104} fontWeight={900} fill={GRN} fontFamily="Nunito, sans-serif">n+10</text>
        </>
      }
    />
  </ThumbFrame>
);

export type { Scene };
