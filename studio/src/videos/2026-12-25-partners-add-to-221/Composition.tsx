import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-partners-add-to-221';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G13 = '#0cc281'; // 13 and its remainders
const P17 = '#7b61ff'; // 17 and its remainders
const B5 = '#2f80ff'; // 5 (variant)
const GOLD = C.amber;
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const GREY = '#b5bac6';
const SHADOW = '0 8px 30px rgba(30,40,80,0.07)';
const rng = (n: number) => Array.from({ length: n }, (_, i) => i);
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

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
/** Tex that fades in at t (and out at `out`). */
const TxH: React.FC<{ x: number; y: number; tex: string; t: number; out?: number; size?: number; color?: string; center?: boolean }> = ({ t, out, ...p }) => (
  <H t={t} out={out}>
    <Tx {...p} />
  </H>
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
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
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
/** A number disc centred on (x, y). */
type DK = 'plain' | 'gold' | 'grey' | 'ghost' | 'red';
const Disc: React.FC<{ x: number; y: number; d?: number; k?: DK; size?: number; t?: number; children?: React.ReactNode }> = ({ x, y, d = 92, k = 'plain', size = 48, t = -30, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 10);
  if (q <= 0) return null;
  const st: Record<DK, [string, string, string, string]> = {
    plain: [C.card, '#c9cedb', INK, 'solid'],
    gold: [GOLD, GOLD, '#2b2100', 'solid'],
    grey: ['#eceef4', '#d6dae4', GREY, 'solid'],
    ghost: ['rgba(255,255,255,0.4)', GREY, GREY, 'dashed'],
    red: ['#fde8e8', RED, RED, 'solid'],
  };
  const [bg, bd, fg, ls] = st[k];
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', background: bg, border: `6px ${ls} ${bd}`, color: fg, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: q, transform: `scale(${0.85 + 0.15 * q})`, whiteSpace: 'nowrap' }}>{children}</div>
  );
};
/** Pill-shaped disc (wider label such as "221 − n"). */
const PillDisc: React.FC<{ x: number; y: number; w: number; k?: DK; size?: number; t?: number; children: React.ReactNode }> = ({ x, y, w, k = 'plain', size = 48, t = -30, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 10);
  if (q <= 0) return null;
  const gold = k === 'gold';
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 46, width: w, height: 92, boxSizing: 'border-box', borderRadius: 46, background: gold ? GOLD : C.card, border: `6px solid ${gold ? GOLD : '#c9cedb'}`, color: gold ? '#2b2100' : INK, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: q, transform: `scale(${0.85 + 0.15 * q})`, whiteSpace: 'nowrap' }}>{children}</div>
  );
};
const Arrow2: React.FC<{ x1: number; x2: number; y: number; color?: string; t: number; w?: number }> = ({ x1, x2, y, color = P17, t, w = 8 }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 14);
  if (q <= 0) return null;
  const x = x1 + (x2 - x1) * q;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <path d={`M${x1} ${y} H${x}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
      {q > 0.9 && <path d={`M${x2 - 18} ${y - 16} L${x2} ${y} L${x2 - 18} ${y + 16} M${x1 + 18} ${y - 16} L${x1} ${y} L${x1 + 18} ${y + 16}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

// ---------- question card / choices ----------
const CH = [21, 68, 221, 442, 663];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number; hi?: number; t?: number; pulseAt?: (i: number) => number }> = ({ x, y, size = 50, start = () => 0, hi, t = 0, pulseAt }) => {
  const f = useCurrentFrame();
  const hl = hi !== undefined ? ease(f, t, 12) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.4 }}>
      {CH.map((c, i) => {
        const on = hi === i ? hl : 0;
        const pl = pulseAt ? pulse(f, pulseAt(i), 18) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? `rgba(33,196,93,${0.2 + 0.5 * on})` : C.card, border: on > 0 ? `4px solid ${OK}` : `4px solid ${pl > 0.05 ? GREY : 'transparent'}`, borderRadius: size * 0.4, padding: `${size * 0.2}px ${size * 0.45}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.08 * pl})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; texSize?: number; rT?: number; dT?: number; sT?: number }> = ({ x, y, w, size = 52, texSize = 64, rT = 1e6, dT = 1e6, sT = 1e6 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.5, boxShadow: SHADOW }}>
    What is the <Mark on={sT}><span style={{ fontWeight: 800 }}>sum of all</span></Mark> integers <i>n</i> with{' '}
    <Mark on={rT}>
      <Tex tex="1\le n\le221" size={texSize} />
    </Mark>
    <br />
    such that{' '}
    <Mark on={dT}>
      <Tex tex="n^2+1" size={texSize} />
    </Mark>{' '}
    is <Mark on={dT}><span style={{ fontWeight: 800 }}>divisible by</span></Mark>{' '}
    <Mark on={dT}>
      <Tex tex="221" size={texSize} />
    </Mark>
    ?
  </div>
);
const VCard: React.FC<{ x: number; y: number; w: number; size?: number; texSize?: number; sT?: number; dT?: number }> = ({ x, y, w, size = 52, texSize = 64, sT = 1e6, dT = 1e6 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.5, boxShadow: SHADOW }}>
    What is the <Mark on={sT}><span style={{ fontWeight: 800 }}>sum of all</span></Mark> integers <i>n</i> with <Tex tex="1\le n\le1105" size={texSize} />
    <br />
    such that{' '}
    <Mark on={dT}>
      <Tex tex="n^2+1" size={texSize} />
    </Mark>{' '}
    is divisible by <Tex tex="1105" size={texSize} />?
  </div>
);

// ---------- gate ----------
const GateBox: React.FC<{ x: number; y: number; w: number; h: number; tex: string; size?: number; open?: number; appear?: number }> = ({ x, y, w, h, tex, size = 72, open = 1e6, appear = -30 }) => {
  const f = useCurrentFrame();
  const q = ease(f, appear, 12);
  const o = ease(f, open, 10);
  if (q <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: o > 0 ? `rgba(12,194,129,${0.14 * o})` : C.card, border: `6px solid ${G13}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: q, boxShadow: SHADOW, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={INK} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const shuf = ease(f, s(0, 0.45), 12) * 30;
  const bob = 1 + 0.05 * pulse(f, s(1, 0.1), 40);
  const xs = [90, 220, 350, 480, 610, 740];
  return (
    <>
      <H t={0}>
        <div style={{ position: 'absolute', left: 1320, top: 150, transform: 'translateX(-50%)', textAlign: 'center', background: C.card, border: `6px solid ${G13}`, borderRadius: 28, padding: '16px 20px', boxShadow: SHADOW, whiteSpace: 'nowrap' }}>
          <Tex tex="n^2+1\ \text{divisible by}\ 221?" size={60} />
        </div>
        {/* the closed gate */}
        <div style={{ position: 'absolute', left: 1290, top: 330, width: 60, height: 330, borderRadius: 30, background: `repeating-linear-gradient(180deg, ${G13} 0 36px, #0aa56c 36px 44px)`, boxShadow: SHADOW }} />
        <div style={{ position: 'absolute', left: 1318, top: 300, width: 4, height: 40, background: GREY }} />
        {xs.map((x, i) => (
          <Disc key={i} x={x + shuf} y={560} d={100} size={52}>
            {i + 1}
          </Disc>
        ))}
        <Tx x={830 + shuf} y={528} tex="\dots" size={72} color={C.muted} />
        <Disc x={1010 + shuf} y={560} d={130} size={52}>
          221
        </Disc>
      </H>
      <H t={s(1, 0.2)}>
        <div style={{ position: 'absolute', left: 160, top: 740, transform: `scale(${bob})`, background: C.card, border: `6px solid ${G13}`, borderRadius: 999, padding: '6px 44px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>
          more than 10 <span style={{ color: G13 }}>?</span>
        </div>
      </H>
      <H t={s(1, 0.5)}>
        <div style={{ position: 'absolute', left: 860, top: 740, transform: `scale(${bob})`, background: C.card, border: `6px solid ${P17}`, borderRadius: 999, padding: '6px 44px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>
          fewer than 10 <span style={{ color: P17 }}>?</span>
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
      <QCard x={120} y={150} w={1680} rT={s(0, 0.3)} dT={s(0, 0.6)} sT={s(1, 0.3)} />
      <ChoiceRow x={370} y={540} size={64} start={() => 0} pulseAt={(i) => s(2, 0.22 + i * 0.15)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={120} y={150} w={1680} rT={1e6} dT={1e6} sT={s(1, 0.5)} />
      <GateBox x={100} y={450} w={920} h={170} tex="n^2+1=\text{multiple of }221" size={60} open={s(0, 0.7)} />
      <Tag x={1440} y={385} t={s(1, 0.12)} size={60} color={GOLD} center>
        winners
      </Tag>
      <H t={s(1, 0.1)}>
        <div style={{ position: 'absolute', left: 1120, top: 460, width: 640, height: 150, boxSizing: 'border-box', border: `6px dashed ${GREY}`, borderRadius: 28 }} />
        <div style={{ position: 'absolute', left: 1120, top: 630, width: 640, height: 14, borderRadius: 7, background: GREY }} />
      </H>
      <Card x={540} y={720} w={840} size={54} border={GOLD} t={s(1, 0.5)} center>
        sum of all winners = <span style={{ color: GOLD }}>?</span>
      </Card>
    </>
  );
};

// ---------- pause ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={70} y={150} w={1250} size={42} texSize={54} />
    <ChoiceRow x={70} y={560} size={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={70} y={150} w={1250} size={42} texSize={54} />
    <Tx x={110} y={470} tex="1105=5\times13\times17" size={84} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

// ---------- s1-partner ----------
const NX = (v: number) => 160 + v * 7.24;
const Partner: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const y = 340;
  const arc = ease(f, s(1, 0.05), 16);
  const gold = f >= s(3, 0.2);
  const hl = ease(f, s(4, 0.3), 12);
  return (
    <>
      {/* number line 0..221 */}
      <div style={{ position: 'absolute', left: 160, top: y - 4, width: 1600, height: 8, borderRadius: 4, background: GREY }} />
      {[0, 221].map((v) => (
        <div key={v}>
          <div style={{ position: 'absolute', left: NX(v) - 4, top: y - 20, width: 8, height: 40, background: INK }} />
          <div style={{ position: 'absolute', left: NX(v), top: y + 70, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 900, color: C.muted }}>{v === 0 ? '0' : ''}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: NX(110.5) - 2, top: y - 80, width: 0, height: 160, borderLeft: `4px dashed ${GREY}` }} />
      <Disc x={NX(60)} y={y} k={gold ? 'gold' : 'plain'} t={s(0, 0.4)} d={92} size={56}>
        <i>n</i>
      </Disc>
      <PillDisc x={NX(161)} y={y} w={230} k={gold ? 'gold' : 'plain'} t={s(1, 0.1)} size={48}>
        221 − <i>n</i>
      </PillDisc>
      {arc > 0 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M${NX(60)} ${y - 50} Q${(NX(60) + NX(161)) / 2} ${y - 190} ${NX(161) - 40} ${y - 50}`} stroke={P17} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="1200" strokeDashoffset={1200 * (1 - arc)} />
        </svg>
      )}
      <TxH x={960} y={105} tex="n+(221-n)=221" t={s(3, 0.3)} size={72} center />
      {/* algebra */}
      <TxH x={960} y={450} tex="(221-n)^2=221^2-2\cdot221\,n+n^2" t={s(1, 0.55)} out={s(2, 0.2)} size={76} center />
      <TxH x={960} y={450} tex="(221-n)^2={\color{#b5bac6}221^2-2\cdot221\,n}+{\color{#0cc281}n^2}" t={s(2, 0.2)} out={s(3, 0.3)} size={76} center />
      <H t={s(2, 0.25)} out={s(3, 0.3)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d="M860 548 V568 H1320 V548" stroke={GREY} strokeWidth={6} fill="none" strokeLinecap="round" />
        </svg>
        <div style={{ position: 'absolute', left: 1090, top: 580, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap' }}>multiples of 221</div>
      </H>
      <TxH x={960} y={680} tex="(221-n)^2+1\ \text{and}\ n^2+1:\ \text{same remainder}" t={s(2, 0.65)} out={s(3, 0.3)} size={60} center />
      {/* the end: 221 itself */}
      <Disc x={NX(221)} y={y} k={hl > 0 ? 'red' : 'plain'} t={s(4, 0.1)} d={110} size={44}>
        221
      </Disc>
      <TxH x={960} y={540} tex="221^2+1=221\cdot221+1" t={s(4, 0.2)} size={80} center />
      <H t={s(4, 0.3)}>
        <div style={{ position: 'absolute', left: 960, top: 670, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 20, fontSize: 64, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>
          remainder 1 <Mk ok={false} size={64} />
        </div>
      </H>
      <H t={s(4, 0.75)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M${NX(1)} ${y + 56} V${y + 76} H${NX(220)} V${y + 56}`} stroke={OK} strokeWidth={6} fill="none" strokeLinecap="round" />
        </svg>
        <div style={{ position: 'absolute', left: 960, top: y + 86, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 900, color: OK, whiteSpace: 'nowrap' }}>winners live in 1 … 220</div>
      </H>
    </>
  );
};

// ---------- s1-split ----------
const Split: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TxH x={960} y={130} tex="221={\color{#0cc281}13}\times{\color{#7b61ff}17}" t={s(0, 0.45)} size={100} center />
      <Tag x={1400} y={165} t={s(0, 0.75)} size={52} color={C.muted}>
        different primes
      </Tag>
      <H t={s(1, 0.2)}>
        <div style={{ position: 'absolute', left: 260, top: 300, width: 600, height: 130, boxSizing: 'border-box', background: C.card, border: `6px solid ${G13}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW }}>
          <Tex tex="13\mid n^2+1" size={72} />
        </div>
        <div style={{ position: 'absolute', left: 1060, top: 300, width: 600, height: 130, boxSizing: 'border-box', background: C.card, border: `6px solid ${P17}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW }}>
          <Tex tex="17\mid n^2+1" size={72} />
        </div>
        <div style={{ position: 'absolute', left: 960, top: 340, transform: 'translateX(-50%)', fontSize: 56, fontWeight: 900, color: INK }}>AND</div>
      </H>
      <TxH x={960} y={480} tex="n=13q+r" t={s(2, 0.5)} size={84} center />
      <TxH x={960} y={600} tex="n^2=169q^2+26qr+r^2" t={s(3, 0.1)} out={s(3, 0.45)} size={84} center />
      <TxH x={960} y={600} tex="n^2={\color{#b5bac6}169q^2+26qr}+{\color{#0cc281}r^2}" t={s(3, 0.45)} size={84} center />
      <Tag x={980} y={725} t={s(3, 0.5)} size={52} color={C.muted} center>
        multiples of 13
      </Tag>
      <H t={s(3, 0.7)}>
        <div style={{ position: 'absolute', left: 1500, top: 725, transform: 'translateX(-50%)', background: G13, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>only r matters</div>
      </H>
    </>
  );
};

// ---------- tables ----------
const TCell: React.FC<{ x: number; y: number; w?: number; h?: number; t: number; color?: string; dim?: number; slide?: number; children: React.ReactNode }> = ({ x, y, w = 140, h = 100, t, color, dim = 0, slide = 0, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  if (q <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x + (1 - q) * slide, top: y, width: w, height: h, boxSizing: 'border-box', opacity: q * (1 - 0.6 * dim), background: color ? `${color}22` : C.card, border: `6px solid ${color ?? C.line}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: INK, boxShadow: SHADOW }}>{children}</div>
  );
};
const Table: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const X = (c: number) => 330 + c * 150;
  const vals = [1, 2, 5, 10, 17, 26, 37, 50, 65];
  const green = f >= s(2, 0.15);
  const dim26 = ease(f, s(3, 0.2), 10);
  const purple = f >= s(4, 0.15);
  const tAt = (c: number) => (c < 7 ? s(1, 0.3 + 0.09 * c) : s(3, 0.5 + 0.1 * (c - 7)));
  return (
    <>
      <Tx x={110} y={150} tex="r" size={64} />
      <Tx x={80} y={285} tex="r^2+1" size={56} />
      {rng(9).map((c) => {
        const hdr = c < 7 ? s(0, 0.15 + 0.07 * c) : s(3, 0.25 + 0.1 * (c - 7));
        const col = c === 5 && green ? G13 : c === 4 && purple ? P17 : undefined;
        const d = c === 5 ? dim26 : 0;
        return (
          <div key={c}>
            <TCell x={X(c)} y={130} t={hdr} slide={c < 7 ? 0 : 80} dim={d}>
              {c}
            </TCell>
            <TCell x={X(c)} y={260} t={tAt(c)} slide={c < 7 ? 0 : 80} color={col} dim={d}>
              {vals[c]}
            </TCell>
          </div>
        );
      })}
      <Tag x={X(0)} y={400} t={s(0, 0.55)} out={s(3, 0)} size={52} color={G13}>
        r ↔ 13 − r
      </Tag>
      <Tag x={X(0)} y={400} t={s(3, 0.3)} size={52} color={P17}>
        r ↔ 17 − r: test 0 to 8 for 17
      </Tag>
      <Card x={150} y={520} w={760} size={56} border={G13} t={s(2, 0.3)} center>
        <span style={{ color: G13 }}>÷ 13</span> leaves 5 or 8
      </Card>
      <TxH x={530} y={650} tex="13-5=8" t={s(2, 0.75)} size={72} color={G13} center />
      <Card x={1000} y={520} w={760} size={56} border={P17} t={s(4, 0.3)} center>
        <span style={{ color: P17 }}>÷ 17</span> leaves 4 or 13
      </Card>
      <TxH x={1380} y={650} tex="17-4=13" t={s(4, 0.75)} size={72} color={P17} center />
    </>
  );
};

// ---------- s1-hunt ----------
const ROW1 = [4, 13, 21, 30, 38, 47, 55];
const ROW2 = [64, 72, 81, 89, 98, 106];
const Hunt: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const fade = ease(f, s(4, 0.1), 12);
  const lx = (v: number) => 1200 + (v / 221) * 600;
  return (
    <>
      <Card x={100} y={130} w={780} size={50} border={G13} center>
        <span style={{ color: G13 }}>÷ 13</span> leaves 5 or 8
      </Card>
      <Card x={920} y={130} w={780} size={50} border={P17} center>
        <span style={{ color: P17 }}>÷ 17</span> leaves 4 or 13
      </Card>
      {/* mini number line, lower half shaded */}
      <H t={s(0, 0.1)}>
        <div style={{ position: 'absolute', left: lx(0), top: 290, width: lx(221) - lx(0), height: 8, borderRadius: 4, background: GREY }} />
        <div style={{ position: 'absolute', left: lx(0), top: 270, width: lx(110) - lx(0), height: 48, borderRadius: 10, background: 'rgba(245,159,10,0.3)' }} />
        <div style={{ position: 'absolute', left: lx(110.5) - 2, top: 256, height: 76, borderLeft: `4px dashed ${GREY}` }} />
        <div style={{ position: 'absolute', left: 110, top: 262, fontSize: 52, fontWeight: 900, color: INK, whiteSpace: 'nowrap' }}>smaller one ≤ 110</div>
      </H>
      <H t={s(1, 0.1)}>
        <div style={{ position: 'absolute', left: 150, top: 380, width: 1620, height: 440, boxSizing: 'border-box', border: `6px dashed ${GREY}`, borderRadius: 30 }} />
        <div style={{ position: 'absolute', left: 190, top: 345, background: C.bg, padding: '0 20px', fontSize: 50, fontWeight: 900, color: P17, whiteSpace: 'nowrap' }}>÷ 17 leaves 4 or 13</div>
      </H>
      {[...ROW1, ...ROW2].map((v, i) => {
        const r1 = i < 7;
        const col = r1 ? i : i - 7;
        const x = 190 + col * 220;
        const y = r1 ? 430 : 640;
        const rem = v % 13;
        const win = rem === 8;
        const keep = rem === 5 || rem === 8;
        const dropT = s(2, 0.08 + 0.055 * i);
        const q = ease(f, dropT, 10);
        const remT = s(3, 0.3 + 0.06 * i);
        return (
          <div key={v}>
            <div style={{ position: 'absolute', left: x, top: y - (1 - q) * 40, width: 190, height: 100, boxSizing: 'border-box', opacity: q * (keep ? 1 : 1 - 0.75 * fade), background: win && fade > 0 ? `rgba(245,159,10,${fade})` : C.card, border: `6px solid ${win && fade > 0 ? GOLD : C.line}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: win && fade > 0 ? '#2b2100' : INK, boxShadow: SHADOW, transform: `scale(${1 + (win ? 0.1 * pulse(f, s(4, 0.1), 20) : 0)})` }}>{v}</div>
            <div style={{ position: 'absolute', left: x, top: y + 100, width: 190, textAlign: 'center', fontSize: 48, fontWeight: 900, color: G13, opacity: ease(f, remT, 8) * (keep ? 1 : 1 - 0.75 * fade) }}>{rem}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- s1-answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const one = ease(f, s(1, 0.55), 10);
  const sumT = s(2, 0.05);
  const done = ease(f, s(2, 0.6), 10);
  return (
    <>
      <Tag x={420} y={125} t={s(1, 0.7)} size={52} color={P17} center>
        fewer than 10 ✓
      </Tag>
      <Tag x={1100} y={125} t={s(1, 0.85)} size={52} color={GOLD} center>
        4 winners
      </Tag>
      <Disc x={400} y={310} k="gold" d={110} size={56}>
        21
      </Disc>
      <Disc x={400} y={470} k="gold" d={110} size={56}>
        47
      </Disc>
      <Disc x={1520} y={310} k={one > 0 ? 'gold' : 'ghost'} d={110} size={56}>
        {one > 0 ? '200' : ''}
      </Disc>
      <Disc x={1520} y={470} k={f >= s(1, 0.4) ? 'gold' : 'ghost'} d={110} size={56}>
        {f >= s(1, 0.4) ? '174' : ''}
      </Disc>
      <H t={s(1, 0.1)} out={sumT}>
        <Arrow2 x1={500} x2={1420} y={310} t={0} w={6} />
        <Arrow2 x1={500} x2={1420} y={470} t={0} w={6} />
      </H>
      <TxH x={960} y={270} tex="21+200=221" t={sumT} size={72} center />
      <TxH x={960} y={430} tex="47+174=221" t={s(2, 0.3)} size={72} center />
      <TxH x={900} y={575} tex="47^2+1=2209+1=2210=10\times221" t={s(0, 0.45)} out={s(2, 0.05)} size={62} center />
      <H out={s(2, 0.05)}>
        <MkAt x={1640} y={585} ok t={s(0, 0.8)} size={64} />
      </H>
      <TxH x={960} y={570} tex="2\times221=442" t={s(2, 0.6)} size={100} center />
      <ChoiceRow x={290} y={700} size={60} hi={done > 0 ? 3 : undefined} t={s(2, 0.97)} />
      <Chime at={at(scene, 2, 0.97)} />
    </>
  );
};

// ---------- seat grid ----------
const GX = 200;
const GY = 190;
const CELL = 48;
const cx = (c: number) => GX + 24 + CELL * c;
const cy = (r: number) => GY + 24 + CELL * r;
const Seats: React.FC<{ color: (r: number, c: number) => string | undefined; popRows?: [number, number][]; popCols?: [number, number][]; rowT?: number; colT?: number }> = ({ color, popRows = [], popCols = [], rowT = 1e6, colT = 1e6 }) => {
  const f = useCurrentFrame();
  const rp = ease(f, rowT, 10);
  const cp = ease(f, colT, 10);
  const pr = (arr: [number, number][], v: number) => (arr.find(([n]) => n === v) ? ease(f, arr.find(([n]) => n === v)![1], 8) : 0);
  const anyR = popRows.some(([, t]) => f >= t);
  const anyC = popCols.some(([, t]) => f >= t);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {rng(13).map((r) =>
          rng(17).map((c) => (
            <rect key={`${r}-${c}`} x={GX + CELL * c + 3} y={GY + CELL * r + 3} width={CELL - 6} height={CELL - 6} rx={9} fill={color(r, c) ?? '#eceef6'} stroke="#dcdfea" strokeWidth={2} />
          )),
        )}
      </svg>
      {rng(13).map((r) => {
        const p = pr(popRows, r);
        return (
          <div key={r} style={{ position: 'absolute', left: GX - 52 - 14 * p, top: cy(r) - 20 - 8 * p, width: 48 + 28 * p, textAlign: 'center', fontSize: 26 + 26 * p, fontWeight: 900, color: G13, opacity: rp * (anyR && p === 0 ? 0 : 1), zIndex: p > 0 ? 3 : 1, lineHeight: 1.1 }}>{r}</div>
        );
      })}
      {rng(17).map((c) => {
        const p = pr(popCols, c);
        return (
          <div key={c} style={{ position: 'absolute', left: cx(c) - 24 - 8 * p, top: GY - 38 - 14 * p, width: 48 + 16 * p, textAlign: 'center', fontSize: 26 + 26 * p, fontWeight: 900, color: P17, opacity: cp * (anyC && p === 0 ? 0 : 1), zIndex: p > 0 ? 3 : 1, lineHeight: 1.1 }}>{c}</div>
        );
      })}
    </>
  );
};
const hexA = (c: string, a: number) => `${c}${Math.round(a * 255).toString(16).padStart(2, '0')}`;

const SeatsScene: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  // L3 sweep
  const sw = (f - s(3, 0.3)) / 4;
  // L6 diagonal walk
  const w0 = s(6, 0.08);
  const per = (scene.lines[6]?.frames ?? 300) * 0.78 / 221;
  const walked = Math.max(0, Math.min(221, Math.floor((f - w0) / per) + 1));
  const seatK = new Map<string, number>();
  for (let k = 1; k <= 221; k++) seatK.set(`${k % 13}-${k % 17}`, k);
  const color = (r: number, c: number): string | undefined => {
    if (f >= w0) {
      const k = seatK.get(`${r}-${c}`)!;
      if (k <= walked) return f > s(6, 0.88) ? '#bfe9d6' : '#d9d0ff';
      return undefined;
    }
    if (f >= s(3, 0.3) && f < s(4, 0)) {
      const rr = Math.floor(sw);
      if (r === rr) return 'rgba(12,194,129,0.35)';
      if (r < rr) return 'rgba(12,194,129,0.12)';
    }
    return undefined;
  };
  const qm = ease(f, s(0, 0.35), 10);
  const bounce = Math.abs(Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s(5, 0.55)) / 24)) * 2)) * 36;
  return (
    <>
      <Seats color={color} rowT={s(1, 0.4)} colT={s(2, 0.4)} />
      {/* examples without voice */}
      {[1, 2, 3].map((k) => (
        <Disc key={k} x={cx(k)} y={cy(k)} d={40} size={26} t={s(2, 0.55 + 0.1 * k)} k="plain">
          {k}
        </Disc>
      ))}
      {/* right panel */}
      <H t={0} out={s(1, 0)}>
        {[0, 1, 2, 3].map((i) => (
          <Disc key={i} x={1200 + i * 150} y={250} d={110} k={qm > 0.5 ? 'plain' : 'gold'} size={64} t={0}>
            {qm > 0.5 ? '?' : ['21', '47', '174', '200'][i]}
          </Disc>
        ))}
      </H>
      <H t={s(0, 0.6)} out={s(1, 0)}>
        <div style={{ position: 'absolute', left: 1200, top: 380, background: GOLD, color: '#2b2100', borderRadius: 999, padding: '6px 44px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>How many?</div>
      </H>
      <TxH x={1110} y={190} tex="\text{row}=\text{remainder}\div13" t={s(1, 0.4)} out={s(3, 0)} size={56} color={G13} />
      <TxH x={1110} y={310} tex="\text{column}=\text{remainder}\div17" t={s(2, 0.4)} out={s(3, 0)} size={56} color={P17} />
      <TxH x={1110} y={190} tex="{\color{#0cc281}13}\times{\color{#7b61ff}17}=221\ \text{seats}" t={s(3, 0.2)} out={s(4, 0)} size={72} />
      {/* L4: two discs on one seat */}
      <H t={s(4, 0.2)} out={s(6, 0)}>
        <Disc x={cx(6) - 14} y={cy(2) - 12} d={40} size={26} k="gold">
          a
        </Disc>
        <Disc x={cx(6) + 14} y={cy(2) + 12 - (f >= s(5, 0.55) ? bounce : 0)} d={40} size={26} k="plain">
          b
        </Disc>
      </H>
      <TxH x={1110} y={190} tex="b-a" t={s(4, 0.5)} out={s(5, 0)} size={72} />
      <TxH x={1110} y={290} tex="\text{a multiple of }13" t={s(4, 0.6)} out={s(5, 0)} size={56} color={G13} />
      <TxH x={1110} y={370} tex="\text{and of }17" t={s(4, 0.75)} out={s(5, 0)} size={56} color={P17} />
      <TxH x={1110} y={190} tex="\text{gap}\ge221" t={s(5, 0.15)} out={s(6, 0)} size={84} color={RED} />
      <TxH x={1110} y={310} tex="\text{largest gap}" t={s(5, 0.3)} out={s(6, 0)} size={56} />
      <TxH x={1110} y={390} tex="221-1=220" t={s(5, 0.3)} out={s(6, 0)} size={80} />
      <H t={s(5, 0.55)} out={s(6, 0)}>
        <svg style={{ position: 'absolute', left: cx(6) - 26, top: cy(2) - 26 }} width={52} height={52} viewBox="0 0 52 52">
          <path d="M6 6 L46 46 M46 6 L6 46" stroke={RED} strokeWidth={8} strokeLinecap="round" />
        </svg>
      </H>
      <Tag x={1110} y={620} t={s(6, 0.88)} size={64} color={G13}>
        one number per seat
      </Tag>
    </>
  );
};

// ---------- s2-cross ----------
const Cross: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const rowsLit = [5, 8];
  const colsLit = [4, 13];
  const lit = (r: number, c: number) => {
    const inR = rowsLit.includes(r) && f >= s(0, 0.12 + 0.12 * rowsLit.indexOf(r));
    const inC = colsLit.includes(c) && f >= s(0, 0.5 + 0.12 * colsLit.indexOf(c));
    if (inR && inC && f >= s(1, 0.1)) return GOLD;
    if (inR && inC) return f >= s(0, 0.5) ? 'rgba(12,194,129,0.5)' : 'rgba(12,194,129,0.3)';
    if (inR) return 'rgba(12,194,129,0.3)';
    if (inC) return 'rgba(123,97,255,0.3)';
    return undefined;
  };
  const cross: [number, number][] = [[5, 4], [5, 13], [8, 4], [8, 13]];
  const arcs = [
    { a: [cx(4), cy(8)], b: [cx(13), cy(5)], col: '#e11d74', t: s(2, 0.55), bend: -90 },
    { a: [cx(13), cy(8)], b: [cx(4), cy(5)], col: '#2563eb', t: s(2, 0.72), bend: 90 },
  ];
  return (
    <>
      <Seats color={lit} rowT={-30} colT={-30} popRows={[[5, s(0, 0.12)], [8, s(0, 0.24)]]} popCols={[[4, s(0, 0.5)], [13, s(0, 0.62)]]} />
      {arcs.map((a, i) => {
        const q = ease(f, a.t, 16);
        if (q <= 0) return null;
        const mx = (a.a[0] + a.b[0]) / 2 + a.bend * 0.4;
        const my = (a.a[1] + a.b[1]) / 2 + a.bend;
        return (
          <svg key={i} style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <path d={`M${a.a[0]} ${a.a[1]} Q${mx} ${my} ${a.b[0]} ${a.b[1]}`} stroke={a.col} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="900" strokeDashoffset={900 * (1 - q)} />
          </svg>
        );
      })}
      {cross.map(([r, c], i) => (
        <Disc key={i} x={cx(c)} y={cy(r)} d={40} size={30} k="gold" t={s(1, 0.2 + 0.14 * i)}>
          ?
        </Disc>
      ))}
      <TxH x={1110} y={150} tex="2\times2=4\ \text{winners}" t={s(1, 0.55)} size={76} />
      <TxH x={1110} y={260} tex="n=221-n\ \Rightarrow\ 2n=221" t={s(2, 0.1)} size={50} />
      <Tag x={1110} y={330} t={s(2, 0.35)} size={56} color={RED}>
        221 is odd ✗
      </Tag>
      <Tag x={1110} y={400} t={s(2, 0.8)} size={60} color={P17}>
        2 pairs
      </Tag>
      <TxH x={1110} y={480} tex="2\times221=442" t={s(3, 0.2)} size={84} />
      <Tag x={1110} y={580} t={s(3, 0.55)} size={52} color={C.muted}>
        same answer
      </Tag>
      <Card x={1100} y={660} w={760} size={46} border={OK} t={s(4, 0.3)} center>
        Only need the sum?<br />Count the pairs.
      </Card>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const line = [0, 1, 2, 3].reduce((a, i) => (f >= s(i, 0) ? i : a), 0);
  const st = (v: number): DK => {
    if (v === 21) return 'gold';
    if (v === 200) return line === 0 ? 'grey' : line === 1 ? 'ghost' : 'gold';
    if (v === 47) return line === 0 ? 'grey' : line === 1 ? 'gold' : line === 2 ? 'ghost' : 'gold';
    return line === 0 ? 'grey' : line === 1 ? 'ghost' : line === 2 ? 'ghost' : 'gold';
  };
  const xs: [number, number][] = [[21, 520], [200, 740], [47, 1180], [174, 1400]];
  const Cd: React.FC<{ x: number; y: number; t: number; letter: string; v: number; children: React.ReactNode }> = ({ x, y, t, letter, v, children }) => (
    <H t={t}>
      <div style={{ position: 'absolute', left: x, top: y, width: 820, height: 280, boxSizing: 'border-box', background: 'rgba(239,67,67,0.08)', border: `6px solid ${RED}`, borderRadius: 28, padding: '14px 34px', boxShadow: SHADOW }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>
          {letter} <span style={{ color: INK }}>{v}</span>
        </div>
        <div style={{ marginTop: 6, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 20 }}>{children}</div>
      </div>
    </H>
  );
  return (
    <>
      {xs.map(([v, x]) => (
        <Disc key={v} x={x} y={175} k={st(v)} d={96} size={46}>
          {v}
        </Disc>
      ))}
      <Cd x={100} y={262} t={s(0, 0.1)} letter="A" v={21}>
        smallest winner only
      </Cd>
      <Cd x={1000} y={262} t={s(1, 0.1)} letter="B" v={68}>
        <Tex tex="21+47=68" size={60} />
        <span style={{ color: C.muted, fontSize: 48 }}>no partners!</span>
      </Cd>
      <Cd x={100} y={550} t={s(2, 0.1)} letter="C" v={221}>
        <Tex tex="21+200=221" size={60} />
        <span style={{ color: C.muted, fontSize: 48 }}>one pair</span>
      </Cd>
      <Cd x={1000} y={550} t={s(3, 0.1)} letter="E" v={663}>
        <Tex tex="3\times221=663" size={60} />
        <span style={{ fontSize: 48 }}>3 pairs</span>
        <div style={{ position: 'absolute', left: 40, top: 180, fontSize: 48, fontWeight: 800 }}>= 6 winners, but only 4</div>
      </Cd>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VCard x={120} y={130} w={1680} sT={s(1, 0.2)} dT={s(1, 0.5)} />
      <TxH x={960} y={520} tex="1105={\color{#2f80ff}5}\times{\color{#0cc281}13}\times{\color{#7b61ff}17}" t={s(0, 0.5)} size={104} center />
    </>
  );
};

// ---------- variant-sol ----------
const SmallSeats: React.FC<{ x: number; y: number; cell: number; lit?: boolean; t: number }> = ({ x, y, cell, lit, t }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const on = lit ? ease(f, t + 14, 10) : 0;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: q }} width={cell * 17} height={cell * 13}>
      {rng(13).map((r) =>
        rng(17).map((c) => {
          const cr = (r === 5 || r === 8) && (c === 4 || c === 13);
          return <rect key={`${r}-${c}`} x={c * cell + 1} y={r * cell + 1} width={cell - 2} height={cell - 2} rx={3} fill={cr && on > 0 ? GOLD : '#e6e8f2'} />;
        }),
      )}
    </svg>
  );
};
const VSol: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const blue = f >= s(0, 0.55);
  const copies = [0, 1, 2, 3, 4];
  const cell = 18;
  const Chp: React.FC<{ x: number; y: number; t: number; col: string; v: number }> = ({ x, y, t, col, v }) => (
    <H t={t}>
      <div style={{ position: 'absolute', left: x - 100, top: y, width: 200, height: 100, boxSizing: 'border-box', background: `${col}22`, border: `6px solid ${col}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900 }}>{v}</div>
    </H>
  );
  return (
    <>
      {/* L0-L1: the table for 5 */}
      <H t={0} out={s(2, 0)}>
        <Tx x={110} y={150} tex="r" size={64} />
        <Tx x={80} y={285} tex="r^2+1" size={56} />
        {[0, 1, 2].map((c) => (
          <div key={c}>
            <TCell x={330 + c * 150} y={130} t={s(0, 0.15 + 0.1 * c)}>
              {c}
            </TCell>
            <TCell x={330 + c * 150} y={260} t={s(0, 0.3 + 0.1 * c)} color={c === 2 && blue ? B5 : undefined}>
              {[1, 2, 5][c]}
            </TCell>
          </div>
        ))}
      </H>
      <Card x={960} y={160} w={800} size={56} border={B5} t={s(1, 0.15)} out={s(2, 0)} center>
        <span style={{ color: B5 }}>÷ 5</span> leaves 2 or 3
      </Card>
      <TxH x={1360} y={310} tex="5-2=3" t={s(1, 0.6)} out={s(2, 0)} size={80} color={B5} center />
      {/* L2: the choices per prime */}
      {[
        [400, '5', B5, [2, 3]],
        [960, '13', G13, [5, 8]],
        [1520, '17', P17, [4, 13]],
      ].map(([x, p, col, vs], i) => (
        <div key={i}>
          <TxH x={x as number} y={130} tex={`\\div${p as string}`} t={s(2, 0.1 + 0.15 * i)} out={s(3, 0)} size={80} color={col as string} center />
          {(vs as number[]).map((v, j) => (
            <H key={j} t={s(2, 0.2 + 0.15 * i + 0.05 * j)} out={s(3, 0)}>
              <Chp x={x as number} y={260 + j * 130} t={0} col={col as string} v={v} />
            </H>
          ))}
        </div>
      ))}
      <TxH x={960} y={570} tex="2\times2\times2=8" t={s(2, 0.65)} out={s(3, 0)} size={100} center />
      {/* L3: five copies of the seat grid */}
      <Tag x={960} y={125} t={s(3, 0.1)} out={s(4, 0)} size={52} color={B5} center>
        ÷ 5 leaves 0, 1, 2, 3, 4
      </Tag>
      {copies.map((k) => {
        const x = 135 + k * (cell * 17 + 30);
        const inn = f >= s(3, 0.1) && f < s(4, 0);
        return (
          <div key={k} style={{ opacity: inn ? 1 : 0 }}>
            <SmallSeats x={x} y={230} cell={cell} lit={k === 2 || k === 3} t={s(3, 0.15 + 0.06 * k)} />
            <Tag x={x + (cell * 17) / 2} y={450} t={s(3, 0.2 + 0.06 * k)} out={s(4, 0)} size={56} color={k === 2 || k === 3 ? GOLD : C.muted} center>
              {k}
            </Tag>
          </div>
        );
      })}
      <TxH x={960} y={570} tex="5\times221=1105\ \text{seats}" t={s(3, 0.7)} out={s(4, 0)} size={88} center />
      {/* L4-L5: 8 winners in 4 pairs */}
      {rng(4).map((j) => (
        <div key={j}>
          <Disc x={300 + j * 440} y={210} d={96} k="gold" t={s(4, 0.1 + 0.1 * j)} />
          <Disc x={300 + j * 440 + 200} y={210} d={96} k="gold" t={s(4, 0.15 + 0.1 * j)} />
          <Arrow2 x1={300 + j * 440 + 60} x2={300 + j * 440 + 140} y={210} color={P17} t={s(4, 0.45 + 0.1 * j)} w={6} />
        </div>
      ))}
      <TxH x={960} y={390} tex="n+(1105-n)=1105" t={s(4, 0.6)} size={96} center />
      <TxH x={960} y={560} tex="4\times1105\mathrel{\phantom{=}}\phantom{4420}" t={s(5, 0.1)} size={120} center color={OK} />
      <TxH x={960} y={560} tex="\phantom{4\times1105}=4420" t={s(5, 0.62)} size={120} center color={OK} />
      <Chime at={at(scene, 5, 0.97)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const cc = 28;
  const gx = 700;
  const gy = 160;
  const lit = (r: number, c: number) => {
    const inR = r === 5 || r === 8;
    const inC = c === 4 || c === 13;
    if (inR && inC) return GOLD;
    if (inR) return 'rgba(12,194,129,0.35)';
    if (inC) return 'rgba(123,97,255,0.35)';
    return undefined;
  };
  const out = s(1, 0);
  const g = ease(f, s(1, 0.2), 12);
  return (
    <>
      <H t={s(0, 0.1)} out={out}>
        <Disc x={300} y={230} k="gold" d={110} size={56}>
          21
        </Disc>
        <Disc x={600} y={230} k="gold" d={110} size={56}>
          200
        </Disc>
        <Disc x={300} y={420} k="gold" d={110} size={56}>
          47
        </Disc>
        <Disc x={600} y={420} k="gold" d={110} size={56}>
          174
        </Disc>
        <Tx x={1100} y={180} tex="221+221" size={110} />
        <Tx x={1100} y={330} tex="=2\times221" size={96} />
      </H>
      <Card x={160} y={640} w={1600} size={60} border={OK} t={s(0, 0.5)} out={out} center>
        count the pairs, then multiply
      </Card>
      <div style={{ opacity: g }}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {rng(13).map((r) => rng(17).map((c) => <rect key={`${r}-${c}`} x={gx + c * cc + 1} y={gy + r * cc + 1} width={cc - 2} height={cc - 2} rx={5} fill={lit(r, c) ?? '#e6e8f2'} />))}
        </svg>
      </div>
      <TxH x={1260} y={300} tex="2\times2=4" t={s(1, 0.5)} size={110} />
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  's1-partner': Partner,
  's1-split': Split,
  's1-table': Table,
  's1-hunt': Hunt,
  's1-answer': Answer1,
  's2-seats': SeatsScene,
  's2-cross': Cross,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the closed gate with its sign and three numbers waiting. No winners, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['More', <span key="a">than <span style={{ color: RED }}>10?</span></span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, whiteSpace: 'nowrap' }}>
      <div style={{ background: C.card, border: `8px solid ${G13}`, borderRadius: 32, padding: '14px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
        <Tex tex="(n^2+1)\div221" size={62} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        {[1, 2, 3].map((n) => (
          <div key={n} style={{ width: 112, height: 112, boxSizing: 'border-box', borderRadius: '50%', background: C.card, border: '7px solid #c9cedb', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
        ))}
        <div style={{ width: 70, height: 300, borderRadius: 35, background: `repeating-linear-gradient(180deg, ${G13} 0 34px, #0aa56c 34px 42px)`, marginLeft: 8 }} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
