import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Choices } from '../../lib/ui';

export const SLUG = '2026-12-15-exactly-four-threes';
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const CHIMEF = staticFile(`${SLUG}/sfx/fs-541985.mp3`);

const INK = '#333333';
const PUR = '#7b61ff';
const ORA = '#f59e0b';
const GRN = '#0cc281';
const RED = '#ef4343';
const OK = '#21c45d';
const GREY = '#8a91a0';
const T = String.raw;
const XC = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const YC = (s: string) => T`\textcolor{#f59e0b}{${s}}`;

// ---------- generic helpers ----------
const H: React.FC<{ t?: number; out?: number; children?: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 14}px)`, pointerEvents: 'none' }}>{children}</div>
  );
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 60, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; w?: number; weight?: number; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 46, center, w, weight = 900, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.18, transform: center ? 'translateX(-50%)' : undefined, textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Pillx: React.FC<{ x: number; y: number; t: number; out?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color, size = 46, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; h?: number; t: number; out?: number; size?: number; color?: string; border?: string; children: React.ReactNode }> = ({ x, y, w, h, t, out, size = 46, color = INK, border, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 26px', fontSize: size, fontWeight: 800, color, lineHeight: 1.22, border: border ? `6px solid ${border}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.09)' }}>{children}</div>
  </H>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const Chime: React.FC<{ at: number; vol?: number }> = ({ at: s, vol = 0.3 }) => (
  <Sequence from={Math.max(0, s)} durationInFrames={60} layout="none">
    <Audio src={CHIMEF} volume={vol} />
  </Sequence>
);
/** Red strike line over a block (grows in at frame t). */
const Strike: React.FC<{ t: number; color?: string; children: React.ReactNode }> = ({ t, color = RED, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 10);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${p * 100}% + 12px)`, height: 8, marginTop: -4, borderRadius: 4, background: color, transform: 'rotate(-2.5deg)', transformOrigin: 'left center' }} />
    </span>
  );
};
const SRow: React.FC<{ x: number; y: number; t: number; out?: number; children: React.ReactNode }> = ({ x, y, t, out, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);

// ---------- the threes meter ----------
const SLOT = 150;
const SP = 200;
type MeterP = {
  tex?: string;
  g?: number; // green slots (4 for 81, 3 for 27); the next slot is the forbidden one
  toks?: (number | null | undefined)[]; // start frame of the token in each slot; slot g is the red one
  boxLabel?: string;
  outLabel?: string;
  cx?: number;
  cy?: number;
  s?: number;
  t?: number; // fade-in frame
  out?: number;
  showTex?: boolean;
  hideLabels?: boolean;
  outNote?: string;
  flashAt?: number;
};
const Token: React.FC<{ x: number; y: number; t: number; red?: boolean }> = ({ x, y, t, red }) => {
  const f = useCurrentFrame();
  const sc = pop(f, t);
  if (f < t) return null;
  const rot = red ? 16 * Math.sin((f - t) * 0.8) * Math.exp(-(f - t) / 14) : 0;
  return (
    <div style={{ position: 'absolute', left: x - 68, top: y - 68, width: 136, height: 136, borderRadius: '50%', boxSizing: 'border-box', background: red ? '#fff' : GRN, border: red ? `9px solid ${RED}` : 'none', color: red ? RED : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, transform: `scale(${sc}) rotate(${rot}deg)`, boxShadow: '0 6px 16px rgba(30,40,80,0.22)', lineHeight: 1 }}>
      3
      {red && (
        <div style={{ position: 'absolute', right: -12, bottom: -12, width: 56, height: 56, borderRadius: '50%', background: RED, color: '#fff', fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✗</div>
      )}
    </div>
  );
};
const Meter: React.FC<MeterP> = ({ tex = T`5^n+4^n`, g = 4, toks = [], boxLabel = T`81=3^4`, outLabel = T`243=3^5`, cx = 960, cy = 470, s = 1, t = 0, out, showTex = true, hideLabels, outNote = 'must stay empty', flashAt }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  const xs = range(g + 1).map((i) => 960 + SP * (i - g / 2));
  const bx0 = xs[0] - SLOT / 2 - 16;
  const bx1 = xs[g - 1] + SLOT / 2 + 16;
  const redStart = toks[g];
  const flash = redStart != null && f >= redStart ? Math.max(0, 1 - (f - redStart) / 30) : 0;
  const fl2 = flashAt !== undefined && f >= flashAt ? Math.max(0, 1 - (f - flashAt) / 30) : 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translate(${cx - 960}px, ${cy - 470}px) scale(${s})`, transformOrigin: '960px 470px', pointerEvents: 'none' }}>
      {showTex && (
        <div style={{ position: 'absolute', left: 960, top: 190, transform: 'translateX(-50%)', whiteSpace: 'nowrap', lineHeight: 1.1 }}>
          <Tex tex={tex} size={112} />
        </div>
      )}
      <div style={{ position: 'absolute', left: bx0, top: 470 - SLOT / 2 - 16, width: bx1 - bx0, height: SLOT + 32, boxSizing: 'border-box', borderRadius: 30, border: `7px solid ${GRN}`, background: 'rgba(12,194,129,0.07)' }} />
      {xs.map((x, i) => {
        const outSlot = i === g;
        return (
          <div key={i} style={{ position: 'absolute', left: x - (outSlot ? SLOT / 2 + 8 : SLOT / 2), top: 470 - (outSlot ? SLOT / 2 + 8 : SLOT / 2), width: outSlot ? SLOT + 16 : SLOT, height: outSlot ? SLOT + 16 : SLOT, boxSizing: 'border-box', borderRadius: 26, border: outSlot ? `8px dashed ${RED}` : '5px dashed #c3c9da', background: outSlot ? `rgba(239,67,67,${0.06 + 0.35 * Math.max(flash, fl2)})` : '#fff', boxShadow: outSlot && (flash > 0 || fl2 > 0) ? `0 0 ${40 * Math.max(flash, fl2)}px ${RED}` : undefined }} />
        );
      })}
      {xs.map((x, i) => (toks[i] != null ? <Token key={i} x={x} y={470} t={toks[i] as number} red={i === g} /> : null))}
      {!hideLabels && (
        <>
          <div style={{ position: 'absolute', left: (bx0 + bx1) / 2, top: 560, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 18, color: GRN, whiteSpace: 'nowrap' }}>
            <Tex tex={boxLabel} size={72} color={GRN} />
            <span style={{ fontSize: 64, fontWeight: 900 }}>✓</span>
          </div>
          <div style={{ position: 'absolute', left: xs[g], top: 560, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
            <Tex tex={outLabel} size={72} color={RED} />
          </div>
          <div style={{ position: 'absolute', left: xs[g], top: 662, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 44, fontWeight: 900, color: RED }}>{outNote}</div>
        </>
      )}
    </div>
  );
};
const SMALL = { cx: 1400, cy: 500, s: 0.78 };
const tokRow = (starts: number[]) => starts;

// ================= SCENES =================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const chipT = k(0, 0.18);
  const sc = pop(f, chipT);
  const strike = ease(f, k(0, 0.65), 10);
  return (
    <>
      <Meter toks={[k(1, 0.1), k(1, 0.23), k(1, 0.36), k(1, 0.49), k(1, 0.7)]} />
      {f >= chipT && (
        <div style={{ position: 'absolute', left: 1450, top: 140, background: '#fff', border: `7px solid ${RED}`, color: RED, borderRadius: 999, padding: '6px 38px', fontSize: 84, fontWeight: 900, transform: `scale(${sc})`, whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(239,67,67,0.2)' }}>
          28?
          <div style={{ position: 'absolute', left: -12, top: '50%', width: `calc(${strike * 100}% + 24px)`, height: 10, marginTop: -5, borderRadius: 5, background: RED, transform: 'rotate(-8deg)', transformOrigin: 'left center' }} />
        </div>
      )}
    </>
  );
};

const QCARD = (t1: number, t2: number) => (
  <>
    <div style={{ opacity: ease(useCurrentFrame(), t1, 12) }}>
      For how many whole numbers <Tex tex="n" size={56} />, with <Tex tex={T`1\le n\le 500`} size={56} />,
    </div>
    <div style={{ opacity: ease(useCurrentFrame(), t2, 12), marginTop: 14 }}>
      is <b>81</b> the largest power of 3 that divides <Tex tex={T`5^n+4^n`} size={64} /> ?
    </div>
  </>
);
const QCARD_TEXT = { fontSize: 54, fontWeight: 800, lineHeight: 1.35, color: INK } as const;
const CHOICES = [T`18`, T`19`, T`28`, T`37`, T`55`];

const Question: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={180} y={170} w={1560} t={k(0, 0)} size={54}>
        <div style={QCARD_TEXT}>{QCARD(k(0, 0.05), k(0, 0.05))}</div>
      </Card>
      <Choices x={520} y={560} start={(i) => k(2, 0.45 + 0.1 * i)} items={CHOICES.map((c) => <Tex key={c} tex={c} size={56} />)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const big = ease(f, k(1, 0.05), 16);
  const shrink = ease(f, k(1, 0.1), 40);
  const size = 170 - 106 * shrink;
  return (
    <>
      <SRow x={150} y={150} t={k(0, 0.0)}>
        <Tex tex={T`81=3^4`} size={76} color={GRN} />
        <span style={{ fontSize: 50, fontWeight: 900, color: OK }}>✓ must divide it</span>
      </SRow>
      <SRow x={150} y={290} t={k(0, 0.55)}>
        <Tex tex={T`243=3^5`} size={76} color={RED} />
        <span style={{ fontSize: 50, fontWeight: 900, color: RED }}>✗ must NOT divide it</span>
      </SRow>
      <Meter {...SMALL} t={k(0, 0.7)} />
      {big > 0 && (
        <div style={{ position: 'absolute', left: 150, top: 450, opacity: big, display: 'flex', alignItems: 'center', gap: 30 }}>
          <Tex tex={T`5^{500}`} size={size} />
          {shrink > 0.5 && <span style={{ background: '#e6e9f3', color: GREY, borderRadius: 999, padding: '6px 26px', fontSize: 50, fontWeight: 900, opacity: ease(f, k(1, 0.4), 10) }}>too big!</span>}
        </div>
      )}
      <Pillx x={150} y={690} t={k(1, 0.6)} color={GRN} size={56}>Count the 3s</Pillx>
    </>
  );
};

const PauseQ: React.FC<{ scene: Parameters<SceneComponent>[0]["scene"]; choices: boolean; tex: React.ReactNode }> = ({ scene, choices, tex }) => (
  <>
    <Card x={180} y={105} w={1560} t={0} size={54}>
      <div style={QCARD_TEXT}>{tex}</div>
    </Card>
    {choices && <Choices x={130} y={540} start={() => 0} items={CHOICES.map((c) => <Tex key={c} tex={c} size={56} />)} />}
    <Countdown scene={scene} seconds={5} x={choices ? 1450 : 960} y={choices ? 610 : 660} tick={TICK} />
  </>
);
const Try1: SceneComponent = ({ scene }) => <PauseQ scene={scene} choices tex={QCARD(0, 0)} />;

const Panel: React.FC<{ x: number; y: number; w: number; h: number; t: number; out?: number }> = ({ x, y, w, h, t, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 30, background: C.card, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }} />
  </H>
);

const SolEven: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Panel x={110} y={110} w={880} h={720} t={k(0, 0)} />
      <Tag x={160} y={140} t={k(0, 0.3)} color={PUR} size={56}>÷ 3 → remainder</Tag>
      <SRow x={160} y={225} t={k(1, 0.1)}>
        <Tex tex={T`4\to1`} size={64} />
      </SRow>
      <SRow x={160} y={305} t={k(1, 0.4)}>
        <Tex tex={T`4^2,\ 4^3,\ \dots\to1`} size={64} />
      </SRow>
      <SRow x={160} y={385} t={k(1, 0.72)}>
        <Tex tex={T`25=5^2\to1`} size={64} />
      </SRow>
      <Tag x={160} y={470} t={k(2, 0.05)} color={PUR} size={50}>even n:</Tag>
      <SRow x={160} y={525} t={k(2, 0.2)}>
        <Tex tex={T`5^n=25^{n/2}\to1`} size={60} />
      </SRow>
      <SRow x={160} y={605} t={k(2, 0.5)}>
        <Tex tex={T`4^n\to1`} size={60} />
      </SRow>
      <SRow x={160} y={685} t={k(2, 0.75)}>
        <Tex tex={T`1+1=2`} size={64} color={RED} />
      </SRow>
      <Meter {...SMALL} t={k(3, 0)} />
      <Tag x={1400} y={760} t={k(3, 0.1)} color={GREY} size={54} center>no 3s</Tag>
      <Pillx x={1400} y={140} t={k(3, 0.45)} color={PUR} size={72} center>n is odd</Pillx>
    </>
  );
};

const SolNine: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <SRow x={150} y={150} t={k(0, 0.15)}>
        <Tex tex={T`5=9-4`} size={80} />
      </SRow>
      <Tag x={150} y={260} t={k(0, 0.55)} color={PUR} size={50}>by 9: 5 acts like −4</Tag>
      <SRow x={150} y={380} t={k(1, 0.15)}>
        <Tex tex={T`5^n\to(-4)^n=-4^n`} size={64} />
        <span style={{ fontSize: 44, fontWeight: 900, color: PUR }}>odd n</span>
      </SRow>
      <SRow x={150} y={500} t={k(1, 0.5)}>
        <Strike t={k(1, 0.75)}>
          <Tex tex={T`-4^n`} size={64} />
        </Strike>
        <span style={{ fontSize: 64, fontWeight: 900 }}>+</span>
        <Strike t={k(1, 0.75)}>
          <Tex tex={T`4^n`} size={64} />
        </Strike>
        <Tex tex={T`=0`} size={64} />
        <span style={{ fontSize: 44, fontWeight: 900, color: GREY }}>cancel</span>
      </SRow>
      <Meter {...SMALL} t={k(2, 0)} toks={[k(2, 0.45), k(2, 0.6)]} />
      <Tag x={1400} y={740} t={k(2, 0.5)} color={GRN} size={44} center>every odd n: 9 divides it</Tag>
      <Tag x={1400} y={800} t={k(2, 0.6)} color={GRN} size={44} center>at least two 3s</Tag>
    </>
  );
};

const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  type R = { n: string; val: string; sum?: string; c: string; cin: string; t: number; tc: number; hi?: boolean; fixed?: boolean };
  const rows: R[] = [
    { n: '1', val: '9', c: '2', cin: '0', t: k(1, 0.1), tc: k(1, 0.4) },
    { n: '3', val: '189', sum: T`=27\times7`, c: '3', cin: '1', t: k(1, 0.7), tc: k(2, 0.55) },
    { n: '5', val: '4149', sum: T`=9\times461`, c: '2', cin: '0', t: k(2, 0.5), tc: k(2, 0.6) },
    { n: '7', val: '94509', sum: T`=9\times10501`, c: '2', cin: '0', t: k(2, 0.8), tc: k(2, 0.85) },
    { n: '9', val: '2215269', sum: T`=81\times27349`, c: '4', cin: '2', t: k(3, 0.1), tc: k(3, 0.3), hi: true },
    { n: '15', val: '\u2026', c: '3', cin: '1', t: k(3, 0.62), tc: k(3, 0.78) },
  ];
  const hdr = ease(f, k(0, 0.3), 12);
  const col4 = ease(f, k(4, 0.1), 12);
  return (
    <>
      <Panel x={90} y={110} w={1290} h={730} t={k(0, 0)} />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: hdr }}>
        <div style={{ position: 'absolute', left: 130, top: 135, width: 110, textAlign: 'center', fontSize: 50, fontWeight: 900, color: PUR }}>n</div>
        <div style={{ position: 'absolute', left: 290, top: 128, whiteSpace: 'nowrap' }}><Tex tex={T`5^n+4^n`} size={56} color={PUR} /></div>
        <div style={{ position: 'absolute', left: 1050, top: 135, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, color: GRN }}>3s</div>
        <div style={{ position: 'absolute', left: 1180, top: 135, width: 190, textAlign: 'center', fontSize: 40, fontWeight: 900, color: GREY, opacity: col4 }}>3s in n</div>
      </div>
      {rows.map((r, i) => {
        const y = 215 + i * 106;
        const o = ease(f, r.t, 12);
        const oc = ease(f, r.tc, 10);
        if (o <= 0) return null;
        return (
          <div key={r.n} style={{ position: 'absolute', left: 0, top: y, width: 1920, height: 92, opacity: o }}>
            {r.hi && <div style={{ position: 'absolute', left: 110, top: 0, width: 1250, height: 92, borderRadius: 22, background: 'rgba(12,194,129,0.16)', border: `4px solid ${GRN}`, boxSizing: 'border-box' }} />}
            <div style={{ position: 'absolute', left: 130, top: 12, width: 110, textAlign: 'center', fontSize: 56, fontWeight: 900 }}>{r.n}</div>
            <div style={{ position: 'absolute', left: 290, top: 10, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap' }}>
              <Tex tex={r.val} size={56} />
              {r.sum && <Tex tex={r.sum} size={56} color={r.hi ? GRN : GREY} />}
            </div>
            <div style={{ position: 'absolute', left: 1050, top: 8, width: 120, textAlign: 'center', fontSize: 60, fontWeight: 900, color: GRN, opacity: oc }}>{r.c}</div>
            <div style={{ position: 'absolute', left: 1180, top: 12, width: 190, textAlign: 'center', fontSize: 56, fontWeight: 900, color: GREY, opacity: col4 * ease(f, k(4, 0.15 + 0.06 * i), 8) }}>{r.cin}</div>
          </div>
        );
      })}
      <Card x={1420} y={300} w={450} t={k(4, 0.45)} size={48} border={PUR}>
        <div style={{ fontSize: 44, color: GREY }}>the rule</div>
        <div style={{ color: INK }}>
          3s = 2 +
          <br />
          (3s in n)
        </div>
      </Card>
    </>
  );
};

const SolWhy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const A = k(5, 0);
  return (
    <>
      {/* L1–L5 */}
      <div style={{ position: 'absolute', inset: 0, opacity: fadeTo(f, A - 6, 0, 12) }}>
        <SRow x={140} y={140} t={k(0, 0.12)}>
          <Tex tex={T`${XC('x')}=5^m`} size={64} />
          <Tex tex={T`${YC('y')}=4^m`} size={64} />
        </SRow>
        <SRow x={140} y={240} t={k(0, 0.5)}>
          <Tex tex={T`5^{3m}+4^{3m}=${XC('x')}^3+${YC('y')}^3`} size={60} />
          <span style={{ fontSize: 44, fontWeight: 900, color: GREY }}>m → 3m: tripled</span>
        </SRow>
        <SRow x={140} y={360} t={k(1, 0.2)}>
          <Tex tex={T`${XC('x')}^3+${YC('y')}^3=(${XC('x')}+${YC('y')})(${XC('x')}^2-${XC('x')}${YC('y')}+${YC('y')}^2)`} size={58} />
        </SRow>
        <SRow x={140} y={480} t={k(2, 0.25)}>
          <Tex tex={T`${XC('x')}^2-${XC('x')}${YC('y')}+${YC('y')}^2=(${XC('x')}+${YC('y')})^2-3${XC('x')}${YC('y')}`} size={58} />
        </SRow>
        {/* L4: tokens under the two parts */}
        <H t={k(3, 0.25)} out={A - 8}>
          <Svg>
            {[0, 1].map((i) => (
              <g key={i} transform={`translate(${640 + i * 100} 640)`}>
                <circle r={40} fill={GRN} />
                <text y={18} fontSize={52} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily="inherit">3</text>
              </g>
            ))}
            <g transform="translate(990 640)">
              <circle r={40} fill={GRN} />
              <text y={18} fontSize={52} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily="inherit">3</text>
            </g>
          </Svg>
          <Tag x={690} y={695} t={0} color={GRN} size={44} center>at least two 3s</Tag>
          <Tag x={1090} y={695} t={0} color={GRN} size={44} center>exactly one 3</Tag>
          <div style={{ position: 'absolute', left: 140, top: 760, fontSize: 42, fontWeight: 900 }}>
            <span style={{ color: PUR }}>x</span>, <span style={{ color: ORA }}>y</span>: no 3s
          </div>
        </H>
        <Card x={1180} y={120} w={640} t={k(3, 0.6)} out={A - 8} size={44} border={GRN}>
          <div>(x² − xy + y²) has</div>
          <div style={{ color: GRN }}>exactly one 3</div>
        </Card>
        <Pillx x={1180} y={440} t={k(4, 0.45)} out={A - 8} color={GRN} size={56}>tripling n: +1 three</Pillx>
        <H t={k(4, 0.62)} out={A - 8}>
          <Svg>
            <g transform="translate(1300 640)">
              <circle r={44} fill={GRN} />
              <text y={20} fontSize={56} fontWeight={900} textAnchor="middle" fill="#fff" fontFamily="inherit">3</text>
            </g>
          </Svg>
          <div style={{ position: 'absolute', left: 1365, top: 618, fontSize: 44, fontWeight: 900, color: GREY }}>+1 three</div>
        </H>
      </div>
      {/* L6–L7 */}
      <SRow x={120} y={150} t={k(5, 0.15)}>
        <Tex tex={T`${XC('x')}^k+${YC('y')}^k=(${XC('x')}+${YC('y')})(${XC('x')}^{k-1}-${XC('x')}^{k-2}${YC('y')}+\dots+${YC('y')}^{k-1})`} size={52} />
      </SRow>
      <Tag x={975} y={272} t={k(5, 0.5)} color={GREEN_} size={44} center>k terms</Tag>
      <H t={k(5, 0.5)}>
        <Svg>
          <path d="M 610 232 Q 610 256 635 256 L 1315 256 Q 1340 256 1340 232" fill="none" stroke={GREEN_} strokeWidth={6} />
        </Svg>
      </H>
      <SRow x={120} y={350} t={k(5, 0.7)}>
        <Tex tex={T`k\text{ odd},\ 3\nmid k\quad(k=5,\ 7)`} size={56} />
      </SRow>
      <SRow x={120} y={440} t={k(6, 0.1)}>
        <span style={{ fontSize: 48, fontWeight: 900, color: GREY }}>each term leaves</span>
        <Tex tex={T`1`} size={64} color={GRN} />
        <span style={{ fontSize: 48, fontWeight: 900, color: GREY }}>by 3</span>
      </SRow>
      <SRow x={120} y={550} t={k(6, 0.3)}>
        <Tex tex={T`k=5:\ \ 1+1+1+1+1=5`} size={60} />
      </SRow>
      <SRow x={120} y={660} t={k(6, 0.5)}>
        <Tex tex={T`5\to2\ \text{(by 3)},\ \text{not }0`} size={60} />
      </SRow>
      <Pillx x={1240} y={560} t={k(6, 0.75)} color={GREY} size={54}>×k: +0 threes</Pillx>
    </>
  );
};
const GREEN_ = GRN;

const RuleTex = T`\text{3s in }(5^n+4^n)=2+(\text{3s in }n)`;
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const badge = pop(f, k(5, 0.72));
  return (
    <>
      <SRow x={120} y={125} t={k(0, 0.1)}>
        <Tex tex={RuleTex} size={52} />
        <span style={{ background: OK, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 40, fontWeight: 900 }}>proven ✓</span>
      </SRow>
      <SRow x={120} y={225} t={k(1, 0.1)}>
        <Tex tex={T`2+?=4\ \Rightarrow\ ?=2`} size={56} />
      </SRow>
      <SRow x={800} y={225} t={k(1, 0.55)}>
        <Tex tex={T`9\mid n,\ \ 27\nmid n`} size={56} color={PUR} />
      </SRow>
      <SRow x={120} y={325} t={k(2, 0.25)}>
        <Tex tex={T`n=9m,\ \ m\text{ odd},\ \ 3\nmid m`} size={56} />
      </SRow>
      <SRow x={120} y={425} t={k(3, 0.1)}>
        <Tex tex={T`9m\le500\ \Rightarrow\ m\le55`} size={56} />
        <Tex tex={T`(500\div9\approx55.6)`} size={48} color={GREY} />
      </SRow>
      <SRow x={120} y={530} t={k(3, 0.55)}>
        <Tex tex={T`1,\ 3,\ 5,\ \dots,\ 55`} size={60} />
        <span style={{ background: PUR, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 56, fontWeight: 900 }}>28</span>
      </SRow>
      <SRow x={120} y={635} t={k(4, 0.3)}>
        <span style={{ fontSize: 44, fontWeight: 900, color: RED }}>take out:</span>
        <Strike t={k(4, 0.55)}>
          <Tex tex={T`3,\ 9,\ 15,\ \dots,\ 51`} size={60} />
        </Strike>
        <span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 56, fontWeight: 900 }}>9</span>
      </SRow>
      <SRow x={120} y={745} t={k(5, 0.4)}>
        <Tex tex={T`28-9=19`} size={72} color={OK} />
      </SRow>
      {badge > 0 && f >= k(5, 0.72) && (
        <>
          <div style={{ position: 'absolute', left: 1480, top: 380, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${badge})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>19</div>
          <div style={{ position: 'absolute', left: 1450, top: 650, width: 300, textAlign: 'center', fontSize: 64, fontWeight: 900, color: OK, opacity: ease(f, k(5, 0.8), 8) }}>✓ B</div>
        </>
      )}
      <Chime at={k(5, 0.9)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const G = k(9, 0);
  const grey = ease(f, k(4, 0.5), 12); // 9^3 box
  const grey2 = ease(f, k(6, 0.7), 12); // C(n,2) term
  const lit = (t: number) => ease(f, t, 8);
  const body = fadeTo(f, G - 4, 0, 12);
  const dim = (g: number) => 1 - 0.65 * g;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: body }}>
        <SRow x={120} y={125} t={k(0, 0.3)}>
          <Tex tex={T`5^n=(9-4)^n`} size={64} />
          <span style={{ fontSize: 44, fontWeight: 900, color: PUR }}>n odd</span>
        </SRow>
        {/* terms, top to bottom */}
        <H t={k(1, 0.2)}>
          <div style={{ position: 'absolute', left: 120, top: 235, display: 'flex', alignItems: 'center', gap: 20, opacity: dim(grey) }}>
            <Tex tex={T`5^n+4^n=`} size={56} />
            <div style={{ border: `6px dashed ${grey > 0.1 ? GREY : '#c3c9da'}`, borderRadius: 18, padding: '4px 20px', background: grey > 0.1 ? '#e9ebf2' : '#fff' }}>
              <Tex tex={T`\cdots9^3\text{ or more}`} size={56} />
            </div>
          </div>
        </H>
        <H t={k(1, 0.5)}>
          <div style={{ position: 'absolute', left: 360, top: 350, whiteSpace: 'nowrap', opacity: dim(grey2), padding: '4px 20px', borderRadius: 18, border: `6px solid ${lit(k(3, 0.3)) > 0.5 ? PUR : 'transparent'}`, background: lit(k(3, 0.3)) > 0.5 ? 'rgba(123,97,255,0.12)' : 'transparent' }}>
            <Tex tex={T`-\mathrm{C}(n,2)\cdot81\cdot4^{n-2}`} size={56} />
          </div>
        </H>
        <H t={k(1, 0.7)}>
          <div style={{ position: 'absolute', left: 360, top: 465, whiteSpace: 'nowrap', padding: '4px 20px', borderRadius: 18, border: `6px solid ${lit(k(2, 0.45)) > 0.5 ? GRN : 'transparent'}`, background: lit(k(2, 0.45)) > 0.5 ? 'rgba(12,194,129,0.14)' : 'transparent' }}>
            <Tex tex={T`+\ 9n\cdot4^{n-1}`} size={56} />
          </div>
        </H>
        <H t={k(1, 0.85)}>
          <div style={{ position: 'absolute', left: 360, top: 580, display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', padding: '0 20px' }}>
            <Strike t={k(1, 0.93)}>
              <Tex tex={T`-4^n`} size={56} />
            </Strike>
            <Strike t={k(1, 0.93)}>
              <Tex tex={T`+\ 4^n`} size={56} />
            </Strike>
            <span style={{ fontSize: 40, fontWeight: 900, color: GREY }}>cancel!</span>
          </div>
        </H>
        {/* right column labels */}
        <Tag x={1000} y={480} t={k(2, 0.55)} color={GRN} size={44}>9n × a power of 4</Tag>
        <H t={k(4, 0.3)}>
          <div style={{ position: 'absolute', left: 1000, top: 225 }}>
            <Tex tex={T`9^3=729=3^6`} size={56} color={GREY} />
          </div>
          <div style={{ position: 'absolute', left: 1000, top: 305, fontSize: 40, fontWeight: 900, color: GREY }}>6+ threes: never matter</div>
        </H>
        <Tag x={1000} y={375} t={k(3, 0.7)} color={PUR} size={40} weight={800}>with a minus sign</Tag>
        {/* L6 */}
        <SRow x={120} y={690} t={k(5, 0.35)}>
          <Tex tex={T`81\mid9n\ \Rightarrow\ 9\mid n`} size={58} />
        </SRow>
        {/* L7 */}
        <H t={k(6, 0.1)}>
          <div style={{ position: 'absolute', left: 1000, top: 570 }}>
            <Tex tex={T`\mathrm{C}(n,2)=\dfrac{n(n-1)}{2}`} size={54} />
          </div>
          <div style={{ position: 'absolute', left: 1000, top: 735, fontSize: 40, fontWeight: 900, color: GREY, width: 800 }}>a 9 hides in n, so ×81 gives 3⁶</div>
        </H>
        {/* L8 */}
        <SRow x={120} y={775} t={k(7, 0.4)}>
          <Tex tex={T`243\nmid9n\ \Rightarrow\ 27\nmid n`} size={58} />
        </SRow>
        {/* L9 */}
        <H t={k(8, 0.3)} out={G - 4}>
          <div style={{ position: 'absolute', left: 1000, top: 800, width: 860, fontSize: 40, fontWeight: 900 }}>
            <Tex tex={T`\text{odd }n,\ 9\mid n,\ 27\nmid n`} size={50} color={PUR} />
          </div>
        </H>
      </div>
      <Nineteen start={k(8, 0.62)} out={G - 4} />
      <Chime at={k(8, 0.95)} vol={0.18} />
      {/* L10 */}
      <Card x={300} y={270} w={1320} t={k(9, 0.25)} size={60} border={GRN}>
        <div style={{ textAlign: 'center' }}>
          <Tex tex={T`5+4=9`} size={96} color={GRN} />
          <div style={{ marginTop: 14 }}>Pick it when the bases add to 9</div>
        </div>
      </Card>
    </>
  );
};
const Nineteen: React.FC<{ start: number; out: number }> = ({ start, out }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 1650, top: 110, width: 190, height: 190, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, transform: `scale(${s})`, opacity: fadeTo(f, out, 0, 10), boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>19</div>
  );
};

const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; t: number; head: string; children: React.ReactNode }> = ({ x, y, w, h, t, head, children }) => (
  <Card x={x} y={y} w={w} h={h} t={t} size={46} border={RED}>
    <div style={{ color: RED, fontSize: 56, fontWeight: 900 }}>{head}</div>
    {children}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard x={90} y={120} w={880} h={650} t={k(0, 0)} head="C · 28">
        <div style={{ marginTop: 4 }}>
          <Tex tex={T`9,\ 27,\ 45,\ \dots,\ 495\ \to\ 28`} size={50} />
        </div>
        <div style={{ fontSize: 40, color: GREY, marginTop: 4 }}>every odd multiple of 9</div>
      </TrapCard>
      <Tag x={125} y={365} t={k(0, 0.5)} color={RED} size={46}>n = 27 has:</Tag>
      <Meter cx={530} cy={545} s={0.66} t={k(0, 0.5)} showTex={false} hideLabels toks={[k(0, 0.55), k(0, 0.62), k(0, 0.69), k(0, 0.76), k(0, 0.83)]} />
      <Tag x={530} y={650} t={k(0, 0.85)} color={RED} size={50} center>2 + 3 = 5 threes</Tag>
      <TrapCard x={1010} y={105} w={820} h={235} t={k(1, 0)} head="D · 37">
        <Tex tex={T`55-18=37`} size={52} />
        <div style={{ fontSize: 40, color: GREY }}>even n like 18: 0 threes</div>
      </TrapCard>
      <TrapCard x={1010} y={355} w={820} h={190} t={k(2, 0)} head="E · 55">
        <Tex tex={T`500\div9\ \to\ 55`} size={52} />
        <span style={{ fontSize: 40, color: GREY, marginLeft: 24 }}>no checks</span>
      </TrapCard>
      <TrapCard x={1010} y={560} w={820} h={285} t={k(3, 0)} head="A · 18">
        <Tex tex={T`19-1=18`} size={52} />
        <div>
          <Tex tex={T`n=\mathbf{495}=9\times55\le500`} size={50} color={RED} />
        </div>
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const m = ease(f, k(1, 0.05), 24);
  const cy = 470 + 150 * m;
  const s = 1 - 0.25 * m;
  return (
    <>
      <Meter tex={T`7^n+2^n`} g={3} boxLabel={T`27=3^3`} outLabel={T`81=3^4`} cx={960} cy={cy} s={s} />
      <Card x={180} y={110} w={1560} t={k(1, 0.1)} size={54}>
        <div style={QCARD_TEXT}>
          For how many <Tex tex="n" size={56} />, <Tex tex={T`1\le n\le100`} size={56} />, is <b>27</b> the largest power of 3 that divides <Tex tex={T`7^n+2^n`} size={64} /> ?
        </div>
      </Card>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <PauseQ
    scene={scene}
    choices={false}
    tex={
      <>
        For how many <Tex tex="n" size={56} />, <Tex tex={T`1\le n\le100`} size={56} />, is <b>27</b> the largest power of 3 that divides <Tex tex={T`7^n+2^n`} size={64} /> ?
      </>
    }
  />
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = (i: number, t = 0) => at(scene, i, t);
  const badge = pop(f, k(4, 0.62));
  return (
    <>
      <SRow x={120} y={125} t={k(0, 0.1)}>
        <Tex tex={T`7+2=9`} size={72} />
      </SRow>
      <SRow x={120} y={225} t={k(0, 0.4)}>
        <Tex tex={T`7\to1,\ \ 2^2=4\to1`} size={56} />
      </SRow>
      <SRow x={120} y={320} t={k(0, 0.7)}>
        <Tex tex={T`\text{even }n:\ 1+1=2\ \Rightarrow\ n\text{ odd}`} size={54} />
      </SRow>
      <SRow x={1000} y={135} t={k(1, 0.1)}>
        <Tex tex={T`\text{3s}=2+(\text{3s in }n)`} size={54} />
      </SRow>
      <SRow x={1000} y={235} t={k(1, 0.55)}>
        <Tex tex={T`2+?=3\ \Rightarrow\ ?=1`} size={56} color={PUR} />
      </SRow>
      <SRow x={120} y={440} t={k(2, 0.15)}>
        <Tex tex={T`n=3m,\ \ m\text{ odd},\ \ 3\nmid m`} size={54} />
      </SRow>
      <SRow x={1000} y={440} t={k(2, 0.6)}>
        <Tex tex={T`3m\le100\Rightarrow m\le33`} size={54} />
      </SRow>
      <SRow x={120} y={555} t={k(3, 0.1)}>
        <Tex tex={T`1,\ 3,\ 5,\ \dots,\ 33`} size={60} />
        <span style={{ background: PUR, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 56, fontWeight: 900 }}>17</span>
      </SRow>
      <SRow x={120} y={665} t={k(3, 0.3)}>
        <span style={{ fontSize: 44, fontWeight: 900, color: RED }}>take out:</span>
        <Strike t={k(3, 0.55)}>
          <Tex tex={T`3,\ 9,\ 15,\ 21,\ 27,\ 33`} size={60} />
        </Strike>
      </SRow>
      <SRow x={120} y={775} t={k(4, 0.35)}>
        <Tex tex={T`17-6=11`} size={72} color={OK} />
      </SRow>
      {f >= k(4, 0.62) && (
        <div style={{ position: 'absolute', left: 1460, top: 520, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${badge})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>11</div>
      )}
      <Chime at={k(4, 0.9)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const k = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={160} y={130} w={1600} t={k(0, 0.1)} size={54} border={GRN}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <Tex tex={T`a+b=9`} size={84} color={GRN} />
          <span>neither a multiple of 3</span>
        </div>
        <div style={{ marginTop: 10 }}>
          <Tex tex={T`a=9-b`} size={72} />
        </div>
      </Card>
      <SRow x={200} y={470} t={k(0, 0.55)}>
        <Tex tex={T`5=9-4`} size={64} />
        <span style={{ width: 80 }} />
        <Tex tex={T`7=9-2`} size={64} />
      </SRow>
      <SRow x={200} y={600} t={k(1, 0.15)}>
        <Tex tex={T`\text{odd }n:\ \text{3s}=2+(\text{3s in }n)`} size={60} color={PUR} />
      </SRow>
      <SRow x={200} y={710} t={k(1, 0.6)}>
        <Tex tex={T`\text{even }n:\ 0`} size={60} color={GREY} />
      </SRow>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-even': SolEven,
  'sol1-nine': SolNine,
  'sol1-table': SolTable,
  'sol1-why': SolWhy,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};
void tokRow;
void interpolate;
void clamp;

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 5^n + 4^n over the threes meter: four green 3s in a box labelled 81, a red 3 with ✗ outside.
export const Thumb: React.FC = () => {
  const xs = [60, 170, 280, 390];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It\u2019s', <span key="n"><span style={{ color: RED }}>28</span>?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <Tex tex={T`5^n+4^n`} size={150} />
        <svg width={660} height={260} viewBox="0 0 660 260" style={{ fontFamily: 'inherit' }}>
          <rect x={14} y={30} width={494} height={130} rx={26} fill="rgba(12,194,129,0.1)" stroke={GRN} strokeWidth={8} />
          {xs.map((x) => (
            <g key={x} transform={`translate(${x + 50} 95)`}>
              <circle r={46} fill={GRN} />
              <text y={22} fontSize={64} fontWeight={900} textAnchor="middle" fill="#fff">3</text>
            </g>
          ))}
          <text x={261} y={225} fontSize={72} fontWeight={900} textAnchor="middle" fill={GRN}>81</text>
          <g transform="translate(580 95)">
            <circle r={46} fill="#fff" stroke={RED} strokeWidth={9} />
            <text y={22} fontSize={64} fontWeight={900} textAnchor="middle" fill={RED}>3</text>
            <circle cx={36} cy={38} r={24} fill={RED} />
            <text x={36} y={50} fontSize={34} fontWeight={900} textAnchor="middle" fill="#fff">✗</text>
          </g>
        </svg>
      </div>
    </ThumbFrame>
  );
};
