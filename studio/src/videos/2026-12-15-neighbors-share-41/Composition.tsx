import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-15-neighbors-share-41';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // A
const VIO = C.violet; // B
const AMB = C.amber; // suspect p
const GOLD = '#e8a900'; // the culprit 41
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const T = String.raw;

const col = (c: string, t: string) => T`{\color{${c}}${t}}`;
const cR = (t: string) => col(RED, t);
const cG = (t: string) => col(GOLD, t);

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
/** A maths row that fades in at the first step; later steps swap the tex in place. */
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
const Card: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; border?: string; size?: number; t?: number; out?: number }> = ({ x, y, w, children, border, size = 50, t = 0, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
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

/** Round chip centred at (x, y); pops in at t. */
const Chip: React.FC<{ x: number; y: number; v: string; bg: string; t: number; size?: number; ring?: number; out?: number }> = ({ x, y, v, bg, t, size = 100, ring, out }) => {
  const f = useCurrentFrame();
  const s = pop(f, t) * (out === undefined ? 1 : fadeTo(f, out, 0, 8));
  if (s <= 0.01) return null;
  const w = v.length > 1 ? size * 1.35 : size;
  const rg = ring === undefined ? 0 : ease(f, ring, 22);
  return (
    <>
      {rg > 0 && rg < 1 && <div style={{ position: 'absolute', left: x - w / 2 - 60 * rg, top: y - size / 2 - 60 * rg, width: w + 120 * rg, height: size + 120 * rg, borderRadius: 999, border: `8px solid ${bg}`, opacity: 1 - rg }} />}
      <div style={{ position: 'absolute', left: x - w / 2, top: y - size / 2, width: w, height: size, borderRadius: size / 2, background: bg, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 8px 22px rgba(30,40,80,0.18)' }}>{v}</div>
    </>
  );
};

// ---------- pair tiles A / B with the dashed bridge ----------
const BX = 835; // bridge centre in the main layout
const Pair: React.FC<{ a: string; b: string; cxL?: number; cxR?: number; cy?: number; wL?: number; wR?: number; size?: number; t?: number; bridge?: boolean }> = ({ a, b, cxL = 420, cxR = 1400, cy = 230, wL = 560, wR = 860, size = 60, t = 0, bridge = true }) => {
  const f = useCurrentFrame();
  const h = 150;
  const op = ease(f, t, 12);
  if (op <= 0) return null;
  const card = (cx: number, tex: string, color: string, letter: string, w: number) => (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `7px solid ${color}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={size} color={color} />
      <div style={{ position: 'absolute', left: -18, top: -26, width: 56, height: 56, borderRadius: 28, background: color, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    </div>
  );
  const x1 = cxL + wL / 2;
  const x2 = cxR - wR / 2;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op }}>
      {card(cxL, a, GRN, 'A', wL)}
      {card(cxR, b, VIO, 'B', wR)}
      {bridge && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={x1 + 8} y1={cy} x2={x2 - 8} y2={cy} stroke={C.muted} strokeWidth={7} strokeDasharray="16 14" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};
const PA = T`n^2+n+41`;
const PB = T`(n+1)^2+(n+1)+41`;
/** Label above the bridge: "shared prime p ?" or, once found, "Shared!" with a tick. */
const BridgeLabel: React.FC<{ t: number; shared?: number; out?: number }> = ({ t, shared = 1e9, out }) => {
  const f = useCurrentFrame();
  const sh = ease(f, shared, 8);
  return (
    <H t={t} out={out}>
      <div style={{ position: 'absolute', left: BX - 260, width: 520, top: 78, textAlign: 'center', fontSize: 46, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: 1 - sh }}>
        shared prime <span style={{ color: INK }}>p ?</span>
      </div>
      <div style={{ position: 'absolute', left: BX - 260, width: 520, top: 78, textAlign: 'center', fontSize: 52, fontWeight: 900, color: OK, whiteSpace: 'nowrap', opacity: sh }}>
        Shared! ✓
      </div>
    </H>
  );
};

// ---------- choices ----------
const CH = ['41', '48', '49', '50', '98'];
const ChoiceRow: React.FC<{ x: number; y: number; cw?: number; size?: number; start?: (i: number) => number; hi?: Record<number, number>; glow?: [number, number] }> = ({ x, y, cw = 300, size = 64, start = () => 0, hi = {}, glow }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {CH.map((c, i) => {
        const gl = glow && glow[0] === i ? ease(f, glow[1], 14) : 0;
        const h = hi[i] !== undefined ? pulse(f, hi[i], 50) : 0;
        return (
          <div key={i} style={{ position: 'relative', width: cw, boxSizing: 'border-box', textAlign: 'center', ...fadeUp(f, start(i), 10), background: gl > 0 ? `rgba(33,196,93,${0.18 + 0.4 * gl})` : h > 0 ? `rgba(123,97,255,${0.14 * h})` : C.card, border: gl > 0 ? `5px solid ${OK}` : h > 0 ? `5px solid ${VIO}` : '5px solid transparent', borderRadius: 26, padding: `${size * 0.16}px 0`, fontSize: size, fontWeight: 800, boxShadow: gl > 0 ? `0 0 ${34 * gl}px rgba(33,196,93,0.6)` : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.6, marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the number strip n^2+n+41 ----------
const STRIP = ['43', '47', '53', '61', '71', '…'];
/** Tiles of n^2+n+41 for n = 1..5 then "…", joined by arcs. `cols` positions are given by `pos(i)`. */
const Strip: React.FC<{ pos: (i: number) => [number, number]; tw: number; th: number; vs: number; ls: number; pulses?: Record<number, number>; arcRows?: number[][] }> = ({ pos, tw, th, vs, ls, pulses = {}, arcRows }) => {
  const f = useCurrentFrame();
  const pairs = arcRows ?? [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]];
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {pairs.map(([i, j]) => {
          const [x1, y1] = pos(i);
          const [x2] = pos(j);
          const top = y1 - th / 2;
          const mid = (x1 + x2) / 2;
          return <path key={i} d={`M ${x1} ${top - 4} Q ${mid} ${top - 78} ${x2} ${top - 4}`} fill="none" stroke={C.muted} strokeWidth={6} strokeLinecap="round" />;
        })}
      </svg>
      {STRIP.map((v, i) => {
        const [x, y] = pos(i);
        const p = pulse(f, pulses[i] ?? 1e9, 20);
        const dots = i === 5;
        return (
          <div key={i} style={{ position: 'absolute', left: x - tw / 2, top: y - th / 2, width: tw, height: th, boxSizing: 'border-box', background: dots ? C.line : C.card, border: `5px solid ${p > 0.02 ? GRN : dots ? C.line : C.line}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: vs, fontWeight: 900, color: dots ? C.muted : INK, transform: `scale(${1 + 0.14 * p})`, boxShadow: p > 0.02 ? `0 0 ${28 * p}px rgba(12,194,129,0.5)` : '0 6px 20px rgba(30,40,80,0.07)' }}>
            {v}
            {!dots && <div style={{ position: 'absolute', top: th + 6, left: 0, width: tw, textAlign: 'center', fontSize: ls, fontWeight: 700, color: C.muted }}>n = {i + 1}</div>}
          </div>
        );
      })}
    </>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; texSize?: number; e1?: number; e2?: number; rangeT?: number; factT?: number; arrow?: boolean }> = ({ x, y, w, size = 52, texSize = 70, e1 = 0, e2 = 0, rangeT = 0, factT = 1e6, arrow }) => {
  const f = useCurrentFrame();
  const a = pulse(f, e1, 60);
  const b = pulse(f, e2, 60);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 40, whiteSpace: 'nowrap', justifyContent: 'center' }}>
        <div style={{ borderRadius: 16, padding: '2px 22px', background: `rgba(12,194,129,${0.2 * a})` }}>
          <Tex tex={PA} size={texSize} color={GRN} />
        </div>
        {arrow && (
          <div style={{ fontSize: size * 0.9, color: C.muted, opacity: ease(f, e2, 10) }}>
            n → n+1
          </div>
        )}
        <div style={{ borderRadius: 16, padding: '2px 22px', background: `rgba(123,97,255,${0.2 * b})` }}>
          <Tex tex={PB} size={texSize} color={VIO} />
        </div>
      </div>
      <div style={{ textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, rangeT, 10), marginTop: 6 }}>
        For how many <Tex tex={T`n,\ 1\le n\le 2024`} size={texSize * 0.85} />
      </div>
      <div style={{ textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, rangeT, 10) }}>
        do they <Mark on={factT}>share a factor bigger than 1</Mark>?
      </div>
    </div>
  );
};

// ---------- number line 2 … 2025 ----------
const NX0 = 180;
const NX1 = 1740;
const px = (v: number) => NX0 + ((v - 2) / 2023) * (NX1 - NX0);
const NumLine: React.FC<{ y: number; t: number; k: number; lit?: number; out?: number; litStep?: number }> = ({ y, t, k, lit = 1e9, litStep = 3, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 14) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={NX0} y1={y} x2={NX1} y2={y} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <line x1={NX0} y1={y - 22} x2={NX0} y2={y + 22} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <line x1={NX1} y1={y - 22} x2={NX1} y2={y + 22} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        {range(49).map((j) => {
          const kk = j + 1;
          if (kk > k) return null;
          const lt = f >= lit + (kk - 1) * litStep;
          return <line key={j} x1={px(41 * kk)} y1={y - 34} x2={px(41 * kk)} y2={y + 34} stroke={lt ? OK : GOLD} strokeWidth={lt ? 9 : 7} strokeLinecap="round" />;
        })}
      </svg>
      <div style={{ position: 'absolute', left: NX0 - 40, width: 80, top: y + 40, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>2</div>
      <div style={{ position: 'absolute', left: NX1 - 70, width: 140, top: y + 40, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>2025</div>
    </div>
  );
};
const LabelsOn: React.FC<{ y: number; t41: number; t82: number; tEnd: number; endLabel?: boolean }> = ({ y, t41, t82, tEnd, endLabel = true }) => (
  <>
    <Tag x={px(41) - 70} y={y - 98} t={t41} size={48} color={GOLD}>41</Tag>
    <Tag x={px(82) + 4} y={y - 98} t={t82} size={48} color={GOLD}>82</Tag>
    {endLabel && <Tag x={1380} y={y - 98} t={tEnd} size={48} color={GOLD}>41×49 = 2009</Tag>}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const pos = (i: number): [number, number] => [330 + i * 252, 340];
  return (
    <>
      <Tx x={960} y={120} tex={T`n^2+n+41`} size={84} color={VIO} center />
      <Strip pos={pos} tw={150} th={110} vs={56} ls={40} pulses={{ 0: s(0, 0.15), 1: s(0, 0.45), 2: s(0, 0.75), 5: s(1, 0.3) }} />
      <H t={s(1, 0.15)}>
        <div style={{ position: 'absolute', left: 960 - 250, top: 560, width: 500, height: 170, borderRadius: 60, background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, boxShadow: '0 12px 34px rgba(123,97,255,0.35)' }}>EVER?</div>
      </H>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={60} y={120} w={1800} size={54} texSize={64} e1={s(1, 0.4)} e2={s(2, 0.3)} rangeT={0} factT={s(3, 0.5)} arrow />
      <ChoiceRow x={150} y={570} size={64} start={(i) => s(4, 0.1 + i * 0.17)} hi={{ 0: s(4, 0.1), 1: s(4, 0.27), 2: s(4, 0.44), 3: s(4, 0.61), 4: s(4, 0.78) }} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Pair a={PA} b={PB} t={s(0, 0.1)} />
      <BridgeLabel t={s(2, 0.15)} />
      <TS x={960} y={400} size={66} center steps={[[s(1, 0.2), T`n=1:\ \ A=${col(GRN, '43')},\ \ B=${col(VIO, '47')}`]]} />
      <Tag x={760} y={510} t={s(1, 0.65)} size={52} color={OK} center>43 is prime</Tag>
      <Tag x={1230} y={510} t={s(1, 0.75)} size={52} color={OK} center>47 is prime</Tag>
      <Tag x={960} y={640} t={s(2, 0.4)} size={56} color={C.muted} center>one prime dividing both A and B?</Tag>
    </>
  );
};

const QSmall: React.FC = () => (
  <>
    <QCard x={50} y={110} w={1330} size={42} texSize={50} e1={1e6} e2={1e6} rangeT={0} />
    <ChoiceRow x={50} y={470} cw={200} size={44} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QSmall />
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
  </>
);

// ---------- solution 1 shared frame: tiles + bridge + chip ----------
const Top: React.FC<{ label?: boolean; labelT?: number; shared?: number; chip?: 'p' | '41'; chipT?: number; aha?: number }> = ({ label = true, labelT = 0, shared, chip, chipT = 0, aha }) => (
  <>
    <Pair a={PA} b={PB} t={0} />
    {label && <BridgeLabel t={labelT} shared={shared} />}
    {chip === 'p' && <Chip x={BX} y={230} v="p" bg={AMB} t={chipT} size={96} />}
    {chip === '41' && (
      <>
        <Chip x={BX} y={230} v="p" bg={AMB} t={0} size={96} out={aha} />
        <Chip x={BX} y={230} v="41" bg={GOLD} t={aha ?? 0} size={96} ring={aha} />
      </>
    )}
  </>
);

const Sol1Rule: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Top labelT={0} chip="p" chipT={s(0, 0.55)} />
      <TS x={110} y={400} size={64} steps={[[s(1, 0.1), T`p\mid ${col(GRN, 'A')}\ \text{ and }\ p\mid ${col(VIO, 'B')}\ \Longrightarrow\ p\mid B-A`]]} />
      <TS x={110} y={560} size={64} steps={[[s(2, 0.12), T`7\mid 28,\ 7\mid 21\ \Longrightarrow\ 7\mid 28-21=7`]]} />
    </>
  );
};

const Sol1Diff: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Top labelT={0} chip="p" chipT={0} />
      <TS x={110} y={340} size={60} steps={[[s(0, 0.2), T`B=(n+1)^2+(n+1)+41`]]} />
      <TS x={110} y={425} size={60} steps={[[s(1, 0.1), T`=n^2+2n+1+n+1+41`]]} />
      <TS x={110} y={510} size={60} steps={[[s(1, 0.55), T`=n^2+3n+43`]]} />
      <TS
        x={110}
        y={600}
        size={60}
        steps={[
          [s(2, 0.1), T`B-A=(n^2+3n+43)-(n^2+n+41)`],
          [s(2, 0.4), T`B-A=(${cR('\\cancel{n^2}')}+3n+43)-(${cR('\\cancel{n^2}')}+n+41)`],
        ]}
      />
      <TS x={110} y={685} size={60} steps={[[s(2, 0.7), T`=2n+2`], [s(3, 0.1), T`=2(n+1)`]]} />
      <TS x={920} y={685} size={64} steps={[[s(3, 0.55), T`\boxed{p\mid 2(n+1)}`]]} />
    </>
  );
};

const Block: React.FC<{ x: number; y: number; v: string; t: number; tint?: string; w?: number }> = ({ x, y, v, t, tint, w = 120 }) => (
  <H t={t}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 90, boxSizing: 'border-box', borderRadius: 22, background: tint ?? C.card, border: `5px solid ${tint ? AMB : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: INK }}>{v}</div>
  </H>
);
const Sol1Odd: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Top labelT={0} chip="p" chipT={0} />
      <TS x={110} y={335} size={60} steps={[[s(0, 0.4), T`A=n^2+n+41=n(n+1)+41`]]} />
      <Block x={110} y={430} v="n" t={s(1, 0.1)} />
      <Block x={250} y={430} v="n+1" t={s(1, 0.15)} w={160} />
      <TS x={520} y={440} size={60} steps={[[s(1, 0.4), T`${col(AMB, '4')}\cdot 5=20`]]} />
      <TS x={860} y={440} size={60} steps={[[s(1, 0.6), T`5\cdot ${col(AMB, '6')}=30`]]} />
      <Tag x={1230} y={440} t={s(1, 0.4)} size={52} color={AMB}>one factor is even</Tag>
      <TS x={110} y={545} size={60} steps={[[s(1, 0.8), T`n(n+1)=\text{even}`]]} />
      <TS x={110} y={640} size={60} steps={[[s(2, 0.2), T`\text{even}+41=\text{odd}\ \Longrightarrow\ p\ne 2`]]} />
      <Chip x={1230} y={665} v="2" bg={AMB} t={s(2, 0.55)} size={84} />
      <MkAt x={1275} y={620} ok={false} t={s(2, 0.7)} size={60} />
      <TS x={110} y={735} size={60} steps={[[s(3, 0.1), T`p\mid ${cR('\\cancel{2}')}(n+1)`]]} />
      <TS x={720} y={735} size={68} steps={[[s(3, 0.5), T`\boxed{p\mid n+1}`]]} />
    </>
  );
};

const Sol1Four1: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const aha = s(3, 0.35);
  return (
    <>
      <Top labelT={0} chip="41" aha={aha} />
      <TS x={110} y={340} size={62} steps={[[s(0, 0.25), T`A=n\,${cG('\\underline{(n+1)}')}+41`]]} />
      <TS x={110} y={440} size={62} steps={[[s(1, 0.2), T`p\mid n+1\ \Longrightarrow\ p\mid n(n+1)`]]} />
      <TS x={110} y={540} size={62} steps={[[s(2, 0.3), T`A-n(n+1)=41\ \Longrightarrow\ p\mid 41`]]} />
      <TS x={110} y={650} size={72} steps={[[s(3, 0.1), T`41\text{ is prime}\ \Longrightarrow\ p=${cG('41')}`]]} />
      <Confetti x={960} y={230} start={aha} seed={7} />
    </>
  );
};

const Sol1Check: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Top labelT={0} chip="41" aha={0} shared={s(2, 0.75)} />
      <TS x={110} y={325} size={56} steps={[[s(0, 0.45), T`n=40,\ \ n+1=${cG('41')}`]]} />
      <TS x={110} y={395} size={56} steps={[[s(1, 0.5), T`A=1681=${cG('41')}\times 41`]]} />
      <TS x={110} y={465} size={56} steps={[[s(2, 0.45), T`B=1763=${cG('41')}\times 43`]]} />
      <MkAt x={780} y={470} ok t={s(2, 0.8)} size={56} />
      <TS x={110} y={540} size={56} steps={[[s(3, 0.25), T`A=n${cG('\\underline{(n+1)}')}+41`]]} />
      <TS x={800} y={540} size={56} steps={[[s(3, 0.5), T`B=${cG('\\underline{(n+1)}')}(n+2)+41`]]} />
      <TS x={110} y={615} size={56} steps={[[s(4, 0.2), T`41\mid n+1\ \Longrightarrow\ 41\mid A\ \text{ and }\ 41\mid B`]]} />
      <TS x={110} y={700} size={64} steps={[[s(4, 0.6), T`\boxed{\text{shared factor}\iff 41\mid n+1}`]]} />
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const t0 = s(1, 0.12);
  const t1 = s(1, 0.88);
  const u = Math.min(1, Math.max(0, (f - t0) / (t1 - t0)));
  const k = f < t0 ? 0 : Math.max(1, Math.min(49, Math.floor(1 + 48.999 * Math.pow(u, 1.7))));
  const y = 480;
  const end = s(3, 0.88);
  return (
    <>
      <TS x={960} y={150} size={64} center steps={[[s(0, 0.3), T`1\le n\le 2024\ \Longrightarrow\ 2\le n+1\le 2025`]]} />
      <NumLine y={y} t={s(0, 0.6)} k={f < t0 ? 0 : k} lit={s(3, 0.5)} litStep={2} />
      <LabelsOn y={y} t41={s(1, 0.2)} t82={s(1, 0.3)} tEnd={s(1, 0.85)} />
      {k > 0 && (
        <H t={t0} out={s(2, 0.05)}>
          <Tx x={960} y={590} tex={T`41\times ${k}`} size={80} color={GOLD} center />
        </H>
      )}
      {/* the red tick past the end */}
      <H t={s(2, 0.35)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={px(2050)} y1={y - 44} x2={px(2050)} y2={y + 44} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </svg>
      </H>
      <TS x={960} y={650} size={72} center steps={[[s(2, 0.5), T`${cR('41\\times 50=2050>2025')}`]]} out={s(3, 0.15)} />
      <Tag x={960} y={640} t={s(3, 0.25)} size={76} color={OK} center>49 values of n</Tag>
      <ChoiceRow x={150} y={745} size={52} cw={300} start={() => s(3, 0.1)} glow={[2, end]} />
      <Chime at={end} />
      <Confetti x={960} y={560} start={end} seed={5} />
    </>
  );
};

// ---------- solution 2: the gcd chain ----------
const CHAIN: { tex: string; tag?: string }[] = [
  { tex: T`\gcd(A,\ B)` },
  { tex: T`=\gcd(A,\ B-A)`, tag: 'swap B for B − A' },
  { tex: T`=\gcd(A,\ 2(n+1))`, tag: 'B − A = 2(n+1)' },
  { tex: T`=\gcd(A,\ n+1)`, tag: 'A is odd' },
  { tex: T`=\gcd(A-n(n+1),\ n+1)`, tag: 'take away a multiple of n+1' },
  { tex: T`=\gcd(41,\ n+1)`, tag: 'A − n(n+1) = 41' },
];
const CY = [120, 285, 375, 465, 555, 645];
const Chain: React.FC<{ times: number[]; upto: number }> = ({ times, upto }) => (
  <>
    {CHAIN.slice(0, upto).map((r, i) => (
      <TS key={i} x={110} y={CY[i]} size={64} steps={[[times[i], r.tex]]} />
    ))}
    {CHAIN.slice(0, upto).map((r, i) => r.tag && <Tag key={i} x={1120} y={CY[i] + 10} t={times[i] + 8} size={46} color={C.muted}>{r.tag}</Tag>)}
  </>
);
const Sol2Chain: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chain upto={4} times={[s(0, 0.55), s(1, 0.3), s(2, 0.4), s(3, 0.4)]} />
      <Tag x={110} y={208} t={s(0, 0.2)} size={44} color={C.muted}>gcd = greatest common divisor, the biggest number dividing both</Tag>
    </>
  );
};
const Sol2Four1: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chain upto={6} times={[0, 0, 0, 0, s(0, 0.5), s(1, 0.4)]} />
      <H t={s(2, 0.15)}>
        <div style={{ position: 'absolute', left: 110, top: 735, display: 'flex', gap: 24, alignItems: 'center' }}>
          <div style={{ background: GOLD, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 46, fontWeight: 900 }}>41 if 41 | n+1</div>
          <div style={{ background: C.muted, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 46, fontWeight: 900 }}>1 otherwise</div>
          <div style={{ color: OK, fontSize: 52, fontWeight: 900 }}>→ 49 again</div>
        </div>
      </H>
      <Card x={640} y={80} w={840} size={36} t={s(3, 0.2)} border={VIO}>
        <div style={{ color: VIO, fontWeight: 900 }}>When to pick it</div>
        <div>messy expressions → keep swapping for differences</div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; v: string; text: string; t: number; out?: number; y?: number }> = ({ letter, v, text, t, out, y = 130 }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: 110, top: y, width: 1700, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '14px 34px', display: 'flex', alignItems: 'center', gap: 28, fontSize: 52, fontWeight: 800, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 56, fontWeight: 900 }}>{letter} · {v}</div>
      <div>{text}</div>
    </div>
  </H>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const y = 520;
  return (
    <>
      <TrapCard letter="A" v="41" text="the shared factor, not the count" t={s(0, 0.2)} out={s(1, 0.0)} />
      <MkAt x={1700} y={140} ok={false} t={s(0, 0.5)} out={s(1, 0)} />
      {/* B 48: fence-post */}
      <TrapCard letter="B" v="48" text="steps, not posts" t={s(1, 0.1)} out={s(3, 0)} />
      <NumLine y={y} t={s(1, 0.2)} k={49} lit={s(2, 0.15)} litStep={3} out={s(3, 0)} />
      <H t={s(1, 0.5)} out={s(3, 0)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M ${px(41)} ${y - 50} v -22 H ${px(2009)} v 22`} fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </H>
      <TS x={960} y={340} size={60} center steps={[[s(1, 0.6), T`${cR('\\text{steps}:\\ (2009-41)\\div 41=48')}`]]} out={s(3, 0)} />
      <TS x={960} y={690} size={66} center steps={[[s(2, 0.5), T`\text{posts}=48+1=49`]]} out={s(3, 0)} />
      {/* D 50 */}
      <TrapCard letter="D" v="50" text="rounding up" t={s(3, 0.1)} out={s(4, 0)} />
      <TS x={960} y={400} size={72} center steps={[[s(3, 0.35), T`\text{round up}\to 50\ ${cR('\\times')}`], [s(3, 0.6), T`41\times 50=2050>2025\ ${cR('\\times')}`]]} out={s(4, 0)} />
      {/* E 98 */}
      <TrapCard letter="E" v="98" text="49 + 49" t={s(4, 0.1)} />
      <TS x={960} y={330} size={72} center steps={[[s(4, 0.45), T`49+49=98`]]} />
      <Tag x={960} y={430} t={s(4, 0.6)} size={48} color={C.muted} center>also counting the n where 41 | n</Tag>
      <TS x={960} y={560} size={64} center steps={[[s(5, 0.15), T`n=41:\ \ A=41\times 43\ \checkmark`]]} />
      <TS x={960} y={665} size={64} center steps={[[s(5, 0.5), T`B=41\times 45+${cR('2')}\ ${cR('\\times')}`]]} />
    </>
  );
};

// ---------- variant ----------
const VA = T`n^2+n+15`;
const VB = T`(n+1)^2+(n+1)+15`;
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Pair a={VA} b={VB} t={s(0, 0.1)} />
      <H t={s(1, 0.3)}>
        <div style={{ position: 'absolute', left: 960, top: 430, transform: 'translateX(-50%)', background: C.card, borderRadius: 30, padding: '16px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <Tex tex={T`1\le n\le 100`} size={90} />
        </div>
      </H>
      <Tag x={960} y={620} t={s(1, 0.6)} size={54} color={C.muted} center>how many n share a factor &gt; 1?</Tag>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Pair a={VA} b={VB} cxL={260} cxR={900} wL={440} wR={680} size={52} cy={250} />
    <div style={{ position: 'absolute', left: 650, top: 420, transform: 'translateX(-50%)', background: C.card, borderRadius: 30, padding: '14px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
      <Tex tex={T`1\le n\le 100`} size={76} />
    </div>
    <Tag x={650} y={570} t={0} size={50} color={C.muted} center>how many n share a factor &gt; 1?</Tag>
    <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
  </>
);

const Chip2: React.FC<{ x: number; y: number; t: number; bg: string; children: React.ReactNode }> = ({ x, y, t, bg, children }) => (
  <H t={t}>
    <div style={{ position: 'absolute', left: x, top: y, background: bg, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
const VariantSolve: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const end = s(4, 0.88);
  const cx = 1450;
  const cy = 650;
  const r = 110;
  return (
    <>
      <Tx x={110} y={140} tex={T`A=n^2+n+15,\ \ B=(n+1)^2+(n+1)+15`} size={50} color={C.muted} />
      <TS x={110} y={225} size={64} steps={[[s(0, 0.4), T`\gcd(A,\ B)=\gcd(15,\ n+1)`]]} />
      <TS x={110} y={315} size={64} steps={[[s(1, 0.3), T`15=3\times 5\ \Longrightarrow\ 3\mid n+1\ \text{ or }\ 5\mid n+1`]]} />
      <TS x={110} y={405} size={60} steps={[[s(2, 0.15), T`2\le n+1\le 101`]]} />
      <Chip2 x={110} y={495} t={s(2, 0.5)} bg={VIO}>multiples of 3: 33</Chip2>
      <Chip2 x={760} y={495} t={s(2, 0.75)} bg={C.blue}>multiples of 5: 20</Chip2>
      <TS x={110} y={595} size={56} steps={[[s(3, 0.15), T`15,\ 30,\ 45,\ 60,\ 75,\ 90\ \to\ 6`]]} />
      <H t={s(3, 0.2)}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <circle cx={cx - 70} cy={cy} r={r} fill={VIO} fillOpacity={0.22} stroke={VIO} strokeWidth={7} />
          <circle cx={cx + 70} cy={cy} r={r} fill={C.blue} fillOpacity={0.22} stroke={C.blue} strokeWidth={7} />
          <text x={cx} y={cy + 20} textAnchor="middle" fontSize={58} fontWeight={900} fill={INK} fontFamily="inherit">6</text>
          <text x={cx - 130} y={cy + 18} textAnchor="middle" fontSize={44} fontWeight={900} fill={VIO} fontFamily="inherit">×3</text>
          <text x={cx + 130} y={cy + 18} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.blue} fontFamily="inherit">×5</text>
        </svg>
      </H>
      <H t={s(4, 0.3)}>
        <div style={{ position: 'absolute', left: 110, top: 700, background: C.card, border: `7px solid ${OK}`, borderRadius: 30, padding: '8px 40px', whiteSpace: 'nowrap', boxShadow: '0 0 40px rgba(33,196,93,0.4)' }}>
          <Tex tex={T`33+20-6=47`} size={72} color={OK} />
        </div>
      </H>
      <Chime at={end} />
      <Confetti x={900} y={600} start={end} seed={11} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={150} y={150} w={1620} size={54} t={s(0, 0.2)} border={GRN}>
        <div style={{ whiteSpace: 'nowrap' }}>
          <Tex tex={T`d\mid a\ \text{ and }\ d\mid b\ \Longrightarrow\ d\mid a-b`} size={72} />
        </div>
      </Card>
      <Card x={150} y={360} w={1620} size={50} t={s(1, 0.1)} border={VIO}>
        <div>keep subtracting multiples → a plain number</div>
        <div style={{ color: C.muted, fontSize: 44 }}>every shared factor divides it</div>
      </Card>
      <TS x={100} y={620} size={56} steps={[[s(1, 0.4), T`\gcd(A,B)`]]} />
      <TS x={430} y={620} size={56} steps={[[s(1, 0.55), T`\to\ \gcd(A,\ n+1)`]]} />
      <TS x={960} y={620} size={56} steps={[[s(1, 0.7), T`\to\ \gcd(41,\ n+1)`]]} />
      <Chip x={1700} y={650} v="41" bg={GOLD} t={s(1, 0.85)} size={110} />
      <SignOff start={at(scene, 2, 0.1)} text="Try the variant again without me!" />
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
  'sol1-odd': Sol1Odd,
  'sol1-41': Sol1Four1,
  'sol1-check': Sol1Check,
  'sol1-count': Sol1Count,
  'sol2-chain': Sol2Chain,
  'sol2-41': Sol2Four1,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the number strip of n²+n+41 with neighbour arcs. No 41-pair, no 49, no choices.
export const Thumb: React.FC = () => {
  const pos = (i: number): [number, number] => (i < 3 ? [95 + i * 235, 255] : [95 + (i - 3) * 235, 505]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Any Common', <span key="t" style={{ color: VIO }}>Divisor?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 660, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={T`n^2+n+41`} size={96} color={VIO} />
        </div>
        <Strip pos={pos} tw={190} th={130} vs={72} ls={0} arcRows={[[0, 1], [1, 2], [3, 4], [4, 5]]} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
