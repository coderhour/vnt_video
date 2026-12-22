import { staticFile, useCurrentFrame, Audio, Sequence } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-eighty-four-numerators';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const SLATE = '#5b6b8a';

/** One colour per bucket (denominator), the same in every scene. */
const COL: Record<number, string> = {
  2: '#7b61ff', 3: '#0cc281', 4: '#3c83f6', 6: '#f59f0a', 7: '#d6336c', 12: '#12a8c4', 14: '#6fa800',
  21: '#e8710a', 28: '#4b5bd6', 42: '#a0674b', 84: '#0f766e',
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const fr = (a: number | string, b: number | string) => T`\dfrac{${a}}{${b}}`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; center?: boolean; color?: string }> = ({ x, y, tex, start, size = 72, center = true, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', opacity: ease(f, start, 8), fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 56, center = true, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900 }}>✕</div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string }> = ({ x, y, start, children, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color, opacity: ease(f, start, 8) }}>
      <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={color} /><path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

/** A fraction pill; `alt` is shown instead from `swap` on (the reduced form). */
const FChip: React.FC<{ x: number; y: number; a: number | string; b: number | string; start?: number; size?: number; ra?: number | string; rb?: number | string; swap?: number; color?: string; dim?: boolean }> = ({ x, y, a, b, start = 0, size = 56, ra, rb, swap = INF, color = MET, dim = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = ra !== undefined ? ease(f, swap, 8) : 0;
  const glow = ra !== undefined ? ease(f, swap, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 150, height: 160, transform: `translateX(-50%) scale(${pop(f, start)})`, opacity: dim ? 0.35 : 1, background: '#fff', border: `4px solid ${glow > 0.1 ? GRN : color}`, borderRadius: 26, boxShadow: glow > 0.1 ? `0 0 ${24 * glow}px ${GLOW}` : '0 4px 14px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', fontWeight: 800 }}>
      <div style={{ position: 'absolute', opacity: 1 - k }}><Tex tex={fr(a, b)} size={size} color={C.ink} /></div>
      {ra !== undefined && <div style={{ position: 'absolute', opacity: k }}><Tex tex={T`\dfrac{\textcolor{#0cc281}{${ra}}}{${rb}}`} size={size} color={C.ink} /></div>}
    </div>
  );
};
const GLOW = 'rgba(12, 194, 129, 0.6)';

const Dots: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 72 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y + 20, transform: 'translateX(-50%)', fontSize: size, fontWeight: 900, color: MET, opacity: ease(f, start, 8) }}>⋯</div>;
};

// ---------- question card ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; children: React.ReactNode }> = ({ x = 60, y = 170, w, sz, start = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.5, opacity: ease(f, start, 8) }}>
      {children}
    </div>
  );
};
const CHOICES: [string, string][] = [['A', '1654'], ['B', '1655'], ['C', '1743'], ['D', '3310'], ['E', '3486']];
const ChoiceRow: React.FC<{ cx: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ cx, y, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: ease(f, start, 6), transform: 'translateX(-50%)' }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30)));
        return (
          <div key={l} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO, marginRight: 12 }}>{l}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QText: React.FC<{ sz: number; on?: number }> = ({ sz, on = INF }) => (
  <>
    Write <Tex tex={T`\dfrac{1}{84},\ \dfrac{2}{84},\ \dots,\ \dfrac{83}{84}`} size={sz} /> in lowest terms. What is the sum of the <Mark on={on}>83 numerators</Mark>?
  </>
);

// ---------- intro ----------
const STRIP: [number, number | null][] = [[1, null], [2, null], [3, null], [6, 14], [12, 7], [0, 0], [42, 2], [0, 0], [83, null]];
const SX = (i: number) => 170 + i * 197;
const Intro: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const swaps: Record<number, [number, number, number]> = { 3: [1, 14, at(scene, 1, 0.2)], 4: [1, 7, at(scene, 1, 0.45)], 6: [1, 2, at(scene, 1, 0.7)] };
  const divs: Record<number, string> = { 3: '÷ 6', 4: '÷ 12', 6: '÷ 42' };
  return (
    <>
      {STRIP.map(([a], i) => {
        if (a === 0) return <Dots key={i} x={SX(i)} y={185} start={0} />;
        const sw = swaps[i];
        return (
          <div key={i}>
            <FChip x={SX(i)} y={185} a={a} b={84} start={i * 2} ra={sw?.[0]} rb={sw?.[1]} swap={sw?.[2] ?? INF} />
            {sw && <Label x={SX(i)} y={360} start={sw[2] + 4} size={52} color={GRN} weight={900}>{divs[i]}</Label>}
          </div>
        );
      })}
      <Win from={0} to={L1}>
        <Card x={360} y={420} w={1200} h={400} start={at(scene, 0, 0.12)} />
        <Label x={760} y={440} start={at(scene, 0, 0.18)} size={190} color={RED} weight={900}>3486?</Label>
        <Eq x={960} y={680} tex={T`1 + 2 + \dots + 83`} start={at(scene, 0, 0.3)} size={88} />
        <Cross x={1370} y={540} start={at(scene, 0, 0.62)} size={150} />
      </Win>
      <Win from={L1 + 20}>
        <Label x={960} y={470} start={at(scene, 1, 0.1)} size={76} color={C.ink} weight={900}>83 fractions → reduce each one</Label>
        <Label x={960} y={600} start={at(scene, 1, 0.55)} size={76} color={GRN} weight={900}>add up the new tops</Label>
      </Win>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const pulses = [0.04, 0.5, 0.04, 0.4, 0.75].map((t, i) => at(scene, i < 2 ? 3 : 4, t));
  return (
    <>
      <QCard x={60} y={170} w={1800} sz={58} start={0}>
        <QText sz={64} on={at(scene, 2, 0.5)} />
      </QCard>
      <ChoiceRow cx={960} y={560} size={72} start={L2 - 4} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const g = at(scene, 0, 0.45);
  return (
    <>
      <Eq x={560} y={190} tex={T`\dfrac{\textcolor{#ef4343}{6}}{84}`} start={4} size={110} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(useCurrentFrame(), at(scene, 0, 0.2), 8) }} width={1920} height={520}>
        <path d="M 760 300 H 1100" stroke={MET} strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d="M 1075 275 L 1105 300 L 1075 325" stroke={MET} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Label x={930} y={205} start={at(scene, 0, 0.2)} size={64} color={VIO} weight={900}>÷ 6</Label>
      <Eq x={1300} y={190} tex={T`\dfrac{\textcolor{#21c45d}{1}}{14}`} start={g} size={110} />
      <Label x={960} y={520} start={at(scene, 0, 0.6)} size={72} weight={900}>numerator: <span style={{ color: RED }}>6</span> → <span style={{ color: OK }}>1</span></Label>
      <Chip x={960} y={660} start={L1} color={VIO} size={72}>Add the NEW numerators</Chip>
      <Label x={960} y={770} start={at(scene, 1, 0.5)} size={52} color={C.muted} weight={800}>after every fraction is fully reduced</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={50}>
      <QText sz={54} />
    </QCard>
    <ChoiceRow cx={680} y={540} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- bucket cards ----------
const ROW1 = [2, 3, 4, 6, 7, 12];
const ROW2 = [14, 21, 28, 42, 84];
const BW = 288, BH = 200;
const cardPos = (m: number): [number, number] => {
  const i = ROW1.indexOf(m);
  if (i >= 0) return [46 + i * (BW + 20), 180];
  return [200 + ROW2.indexOf(m) * (BW + 20), 410];
};
const BucketBox: React.FC<{ x: number; y: number; w: number; h: number; m: number | string; color: string; start: number; hs?: number; ring?: number; children?: React.ReactNode }> = ({ x, y, w, h, m, color, start, hs = 90, ring = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, boxShadow: ring > 0 ? `0 0 ${36 * ring}px ${color}` : '0 6px 20px rgba(30,40,80,0.08)', opacity: ease(f, start, 8), transform: `scale(${0.9 + 0.1 * Math.min(1, pop(f, start)) + 0.04 * ring})`, overflow: 'hidden' }}>
      <div style={{ height: hs, background: color, color: '#fff', fontSize: hs * 0.82, fontWeight: 900, textAlign: 'center', lineHeight: `${hs}px` }}>{m}</div>
      {children}
    </div>
  );
};

const SolBuckets: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const all = [...ROW1, ...ROW2];
  const pulse = ease(f, L3, 10) * (1 - ease(f, L4, 12)) * (0.6 + 0.4 * Math.sin(f / 5));
  return (
    <>
      <Win from={0} to={L1}>
        <Eq x={960} y={200} tex={T`\dfrac{6}{84} = \dfrac{1}{14}`} start={at(scene, 0, 0.2)} size={120} />
        <Chip x={560} y={600} start={at(scene, 0, 0.55)} color={VIO} size={60}>numerator = top</Chip>
        <Chip x={1360} y={600} start={at(scene, 0, 0.8)} color={GRN} size={60}>denominator = bottom</Chip>
      </Win>
      <Win from={L1} to={L2}>
        <Eq x={960} y={180} tex={T`\dfrac{6}{84} = \dfrac{1}{14}`} start={at(scene, 1, 0.1)} size={100} />
        <Eq x={960} y={450} tex={T`84 \div 6 = 14`} start={at(scene, 1, 0.35)} size={100} />
        <Label x={960} y={650} start={at(scene, 1, 0.6)} size={60} color={C.muted} weight={900}>84 ÷ common factor = new denominator</Label>
      </Win>
      <Win from={L2}>
        {all.map((m, i) => {
          const [x, y] = cardPos(m);
          return (
            <BucketBox key={m} x={x} y={y} w={BW} h={BH} m={m} color={COL[m]} start={at(scene, 2, 0.28 + 0.045 * i)} hs={100} ring={m === 7 ? pulse : 0}>
              {m === 7 && f >= L3 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 22, opacity: ease(f, at(scene, 3, 0.5), 8) }}>{[1, 2, 3, 4, 5, 6].map((v) => <div key={v} style={{ width: 44, height: 56, borderRadius: 14, background: COL[7], color: '#fff', fontSize: 40, fontWeight: 900, textAlign: 'center', lineHeight: '56px' }}>{v}</div>)}</div>
              )}
            </BucketBox>
          );
        })}
      </Win>
      <Win from={L2} to={L3}>
        <Label x={960} y={660} start={at(scene, 2, 0.8)} size={60} color={RED} weight={900}>never 1: every fraction is below 1</Label>
      </Win>
      <Win from={L3} to={L4}>
        <Label x={960} y={650} start={at(scene, 3, 0.35)} size={58} color={C.ink} weight={900} w={1500}>tops in bucket <span style={{ color: COL[7] }}>m</span> = numbers below m that share no factor with m</Label>
      </Win>
      <Win from={L4}>
        <Eq x={760} y={640} tex={T`\dfrac{3}{7} = \dfrac{36}{84}`} start={at(scene, 4, 0.35)} size={80} />
        <Label x={1180} y={690} start={at(scene, 4, 0.5)} size={64} color={VIO} weight={900} center={false}>× 12 on top and bottom</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: small buckets ----------
const SMALL: Record<number, number[]> = { 2: [1], 3: [1, 2], 4: [1, 3], 6: [1, 5], 7: [1, 2, 3, 4, 5, 6], 12: [1, 5, 7, 11], 14: [1, 3, 5, 9, 11, 13] };
const SM = [2, 3, 4, 6, 7, 12, 14];
const SW = 250, SG = 14, SY = 160, SH = 500, PITCH = 56;
const smX = (m: number) => 43 + SM.indexOf(m) * (SW + SG);
const chipY = (j: number) => SY + 100 + j * PITCH;
const SolSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  // chip arrival times
  const st: Record<number, number[]> = {
    2: [at(scene, 0, 0.32)],
    3: [at(scene, 0, 0.62), at(scene, 0, 0.78)],
    4: [at(scene, 1, 0.14), at(scene, 1, 0.24)],
    6: [at(scene, 1, 0.42), at(scene, 1, 0.52)],
    7: [0.72, 0.76, 0.8, 0.84, 0.88, 0.92].map((t) => at(scene, 1, t)),
    12: [0.12, 0.2, 0.28, 0.36].map((t) => at(scene, 2, t)),
    14: [0.52, 0.58, 0.64, 0.7, 0.76, 0.82].map((t) => at(scene, 2, t)),
  };
  const sums: Record<number, [number, number]> = { 2: [1, at(scene, 6, 0.16)], 3: [3, at(scene, 6, 0.22)], 4: [4, at(scene, 6, 0.3)], 6: [6, at(scene, 6, 0.38)], 7: [21, at(scene, 6, 0.46)], 12: [24, at(scene, 5, 0.75)], 14: [42, at(scene, 6, 0.74)] };
  const cx = (m: number) => smX(m) + 22;
  const arc = (a: number, b: number, bulge: number, col: string, s: number) => {
    const x0 = cx(12) + 88 + 4;
    const y0 = chipY(a) + 25, y1 = chipY(b) + 25;
    const len = y1 - y0 + bulge * 4;
    const p = ease(f, s, 14);
    return <path d={`M ${x0} ${y0} C ${x0 + bulge * 1.5} ${y0}, ${x0 + bulge * 1.5} ${y1}, ${x0} ${y1}`} stroke={col} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />;
  };
  return (
    <>
      {SM.map((m) => (
        <BucketBox key={m} x={smX(m)} y={SY} w={SW} h={SH} m={m} color={COL[m]} start={at(scene, 0, 0.02)} hs={86}>
          {SMALL[m].map((v, j) => {
            const s = st[m][j];
            if (f < s) return null;
            const p = ease(f, s, 10);
            return (
              <div key={v} style={{ position: 'absolute', left: 16, top: 86 + 8 + j * PITCH, width: 88, height: 50, borderRadius: 25, background: COL[m], color: '#fff', fontSize: 48, fontWeight: 900, textAlign: 'center', lineHeight: '50px', opacity: p, transform: `translateY(${(1 - p) * -40}px)` }}>{v}</div>
            );
          })}
          {f >= sums[m][1] && (
            <div style={{ position: 'absolute', left: 112, top: 405, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', color: COL[m], opacity: ease(f, sums[m][1], 8) }}>= {sums[m][0]}</div>
          )}
        </BucketBox>
      ))}
      {/* arcs in bucket 12: 1-11 and 5-7 */}
      <Win from={L3} to={L5}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={900}>
          {arc(0, 3, 30, VIO, at(scene, 3, 0.35))}
          {arc(1, 2, 18, OK, at(scene, 3, 0.6))}
        </svg>
        <div style={{ position: 'absolute', left: cx(12) + 134, top: chipY(0) + 8, fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, at(scene, 3, 0.5), 8) }}>=12</div>
        <div style={{ position: 'absolute', left: cx(12) + 134, top: chipY(1) + 36, fontSize: 48, fontWeight: 900, color: OK, opacity: ease(f, at(scene, 3, 0.75), 8) }}>=12</div>
      </Win>
      <Win from={L3} to={L4}>
        <Eq x={960} y={700} tex={T`\textcolor{#7b61ff}{1 + 11 = 12} \qquad \textcolor{#21c45d}{5 + 7 = 12}`} start={at(scene, 3, 0.4)} size={64} />
      </Win>
      <Win from={L4} to={L5}>
        <Eq x={960} y={700} tex={T`a \text{ shares no factor with } m \iff m - a \text{ shares none}`} start={at(scene, 4, 0.2)} size={60} />
      </Win>
      <Win from={L5} to={L6}>
        <Eq x={960} y={655} tex={T`\text{bucket sum} = m \times \text{count} \div 2`} start={at(scene, 5, 0.1)} size={64} />
        <Eq x={960} y={735} tex={T`\textcolor{#12a8c4}{12} \times 4 \div 2 = 24`} start={at(scene, 5, 0.55)} size={64} />
      </Win>
      <Win from={L6}>
        <Eq x={960} y={710} tex={T`1 + 3 + 4 + 6 + 21 + 24 + 42 = 101`} start={at(scene, 6, 0.78)} size={80} />
      </Win>
    </>
  );
};

// ---------- solution 1: big buckets ----------
const GW = 78, GH = 64, GX = 50, GY = 175;
const fadeKind = (n: number) => (n % 2 === 0 ? 1 : n % 3 === 0 ? 2 : n % 7 === 0 ? 3 : 0);
const BigCard: React.FC<{ x: number; m: number | string; col?: string; start: number; count: string; formula?: string; fStart?: number; result?: number; rStart?: number }> = ({ x, m, col, start, count, formula, fStart = INF, result, rStart = INF }) => {
  const f = useCurrentFrame();
  return (
    <BucketBox x={x} y={175} w={340} h={320} m={m} color={col ?? COL[m as number]} start={start} hs={86}>
      <div style={{ textAlign: 'center', fontSize: 50, fontWeight: 900, lineHeight: 1.1, color: C.ink, marginTop: 12 }}>{count}</div>
      {formula && f >= fStart && <div style={{ textAlign: 'center', fontSize: 50, fontWeight: 800, lineHeight: 1.1, color: C.muted, opacity: ease(f, fStart, 8) }}>{formula}</div>}
      {result !== undefined && f >= rStart && <div style={{ textAlign: 'center', fontSize: 72, fontWeight: 900, lineHeight: 1.1, color: col ?? COL[m as number], opacity: ease(f, rStart, 8), transform: `scale(${Math.min(1.1, pop(f, rStart))})` }}>= {result}</div>}
    </BucketBox>
  );
};
const BX = (i: number) => 50 + i * 370;
const SolBig: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7), L8 = at(scene, 8), L9 = at(scene, 9), L10 = at(scene, 10);
  void L7; void L8;
  const t1 = at(scene, 1, 0.1), n42 = at(scene, 1, 0.4), t2 = at(scene, 1, 0.55), n28 = at(scene, 1, 0.92);
  const t3 = at(scene, 2, 0.15), n24 = at(scene, 2, 0.88);
  const fadeAt = [0, t1, t2, t3];
  const count = f < n42 ? 84 : f < n28 ? 42 : f < n24 ? 28 : 24;
  const cs = [at(scene, 8, 0.1), at(scene, 8, 0.8)];
  return (
    <>
      <Win from={0} to={L3}>
        {Array.from({ length: 84 }, (_, i) => i + 1).map((n) => {
          const k = fadeKind(n);
          const gone = k ? ease(f, fadeAt[k], 12) : 0;
          const col = n === 1 || k === 0 ? COL[84] : MET;
          const x = GX + ((n - 1) % 12) * GW, y = GY + Math.floor((n - 1) / 12) * GH;
          const s = at(scene, 0, 0.1 + 0.4 * (n / 84));
          if (f < s) return null;
          return (
            <div key={n} style={{ position: 'absolute', left: x, top: y, width: GW - 6, height: GH - 6, borderRadius: 14, background: gone > 0.5 ? '#eef0f5' : '#fff', border: `3px solid ${gone > 0.5 ? '#e3e6ee' : col}`, color: gone > 0.5 ? '#c3c8d6' : C.ink, fontSize: 48, fontWeight: 800, textAlign: 'center', lineHeight: `${GH - 12}px`, textDecoration: gone > 0.5 ? 'line-through' : 'none', opacity: 1 - 0.55 * gone, transform: `scale(${1 - 0.1 * gone})`, boxSizing: 'border-box' }}>{n}</div>
          );
        })}
        <Label x={1480} y={170} start={at(scene, 0, 0.5)} size={56} color={C.muted} weight={900}>numbers left</Label>
        {f >= at(scene, 0, 0.5) && (
          <div style={{ position: 'absolute', left: 1480, top: 225, transform: 'translateX(-50%)', fontSize: 240, fontWeight: 900, lineHeight: 1, color: count === 84 ? C.ink : COL[84], opacity: ease(f, at(scene, 0, 0.5), 8) }}>{count}</div>
        )}
        <Chip x={1480} y={560} start={at(scene, 0, 0.75)} color={C.ink} soft size={48}>no factor 2, 3 or 7</Chip>
        <Win from={t1} to={INF}><Label x={1480} y={650} start={t1} size={50} color={MET} weight={900}>✕ evens</Label></Win>
        <Win from={t2} to={INF}><Label x={1480} y={715} start={t2} size={50} color={MET} weight={900}>✕ odd multiples of 3</Label></Win>
        <Win from={t3} to={INF}><Label x={1480} y={780} start={t3} size={50} color={MET} weight={900}>✕ the rest of the 7s</Label></Win>
      </Win>
      <Win from={L3}>
        <BigCard x={BX(0)} m="2–14" col={SLATE} start={L3} count="small buckets" />
        <BigCard x={BX(1)} m={21} start={at(scene, 3, 0.12)} count="12 numbers" formula="21 × 12 ÷ 2" fStart={at(scene, 6, 0.1)} result={126} rStart={at(scene, 6, 0.42)} />
        <BigCard x={BX(2)} m={28} start={at(scene, 4, 0.1)} count="12 numbers" formula="28 × 12 ÷ 2" fStart={at(scene, 6, 0.5)} result={168} rStart={at(scene, 6, 0.72)} />
        <BigCard x={BX(3)} m={42} start={at(scene, 5, 0.1)} count="12 numbers" formula="42 × 12 ÷ 2" fStart={at(scene, 6, 0.78)} result={252} rStart={at(scene, 6, 0.96)} />
        <BigCard x={BX(4)} m={84} start={L3} count="24 numbers" formula="84 × 24 ÷ 2" fStart={at(scene, 7, 0.05)} result={1008} rStart={at(scene, 7, 0.6)} />
        <Win from={L4} to={L6}>
          <Label x={BX(2) + 170} y={505} start={at(scene, 4, 0.3)} size={38} color={COL[28]} weight={900} w={340}>14 odd numbers<br />− 7, 21 = 12</Label>
        </Win>
        <Win from={L5} to={L6}>
          <Label x={BX(3) + 170} y={505} start={at(scene, 5, 0.3)} size={38} color={COL[42]} weight={900} w={340}>21 odd − 7 = 14<br />− 7, 35 = 12</Label>
        </Win>
        <Eq x={BX(0) + 170} y={395} tex={T`\textcolor{#5b6b8a}{= 101}`} start={L3 + 10} size={72} />
        <Eq x={900} y={560} tex={T`1+2+2+2+6+4+6+12+12+12+24 = 83`} start={cs[0]} size={58} />
        <Tick x={1790} y={558} start={cs[1]}>{''}</Tick>
        <Eq x={900} y={620} tex={T`\textcolor{#5b6b8a}{101} + \textcolor{#e8710a}{126} + \textcolor{#4b5bd6}{168} + \textcolor{#a0674b}{252} + \textcolor{#0f766e}{1008}`} start={L9 + 6} size={72} />
        <Eq x={900} y={725} tex={T`= 1655`} start={L10} size={110} color={OK} />
        <Answer x={1640} y={700} value="B" start={lineEnd(scene, 10)} chime={CHIME} />
        <Confetti x={1640} y={700} start={lineEnd(scene, 10)} seed={5} />
      </Win>
    </>
  );
};

// ---------- solution 2 ----------
const PCOL = [3, 3, 3, 3, 3];
void PCOL;
const PX = [330, 620, 910, 1200, 1780];
const PK = [1, 2, 3, 6, 41];
const PartnerChip: React.FC<{ x: number; y: number; a: number; start: number; ring?: boolean }> = ({ x, y, a, start, ring }) => (
  <div style={{ outline: ring ? `6px solid ${VIO}` : 'none', outlineOffset: 6, borderRadius: 26 }}>
    <FChip x={x} y={y} a={a} b={84} start={start} color={ring ? VIO : MET} />
  </div>
);
const TRow: React.FC<{ x: number; y: number; m: number; c: number; start: number }> = ({ x, y, m, c, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', opacity: ease(f, start, 8), transform: `translateX(${(1 - ease(f, start, 10)) * -30}px)` }}>
      <div style={{ minWidth: 112, textAlign: 'center', background: COL[m], color: '#fff', borderRadius: 18, fontSize: 60, fontWeight: 900, padding: '0 12px', lineHeight: '68px' }}>{m}</div>
      <div style={{ fontSize: 60, fontWeight: 900, color: C.ink }}>× {c} = <span style={{ color: COL[m] }}>{m * c}</span></div>
    </div>
  );
};
const TABLE: [number, number][] = [[2, 1], [3, 2], [4, 2], [6, 2], [7, 6], [12, 4], [14, 6], [21, 12], [28, 12], [42, 12], [84, 24]];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L8 = at(scene, 8);
  const rowT: number[] = [
    ...[0.42, 0.5, 0.58, 0.66, 0.75, 0.85, 0.95].map((t) => at(scene, 6, t)),
    ...[0.18, 0.4, 0.62, 0.9].map((t) => at(scene, 7, t)),
  ];
  const ry = (i: number) => 205 + i * 70;
  return (
    <>
      <Win from={0} to={L2}>
        {PK.map((k, i) => {
          const x = PX[i];
          const s = i === 4 ? at(scene, 0, 0.55) : at(scene, 0, 0.1 + 0.1 * i);
          const hi1 = f >= at(scene, 1, 0.2) && i === 0;
          const hi6 = f >= at(scene, 1, 0.65) && i === 3;
          return (
            <div key={k}>
              <PartnerChip x={x} y={200} a={k} start={s} ring={hi1 || hi6} />
              <PartnerChip x={x} y={450} a={84 - k} start={s + 4} ring={hi1 || hi6} />
              <Label x={x} y={352} start={at(scene, 0, 0.45 + 0.04 * i)} size={64} color={OK} weight={900}>+</Label>
              <Label x={x} y={622} start={at(scene, 0, 0.6 + 0.05 * i)} size={64} color={OK} weight={900}>= 1</Label>
            </div>
          );
        })}
        <Dots x={1490} y={200} start={at(scene, 0, 0.5)} />
        <Dots x={1490} y={450} start={at(scene, 0, 0.5)} />
        <Label x={960} y={750} start={at(scene, 0, 0.35)} size={56} color={C.muted} weight={900}>fold the list: k lands on 84 − k</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Eq x={460} y={200} tex={T`\dfrac{6}{84} = \dfrac{\textcolor{#7b61ff}{1}}{14}`} start={at(scene, 2, 0.12)} size={120} />
        <Eq x={1360} y={200} tex={T`\dfrac{78}{84} = \dfrac{\textcolor{#7b61ff}{13}}{14}`} start={at(scene, 2, 0.3)} size={120} />
        <Eq x={960} y={520} tex={T`\textcolor{#7b61ff}{1 + 13} = 14`} start={at(scene, 2, 0.65)} size={120} />
        <Label x={960} y={680} start={at(scene, 2, 0.75)} size={60} color={OK} weight={900}>the tops add up to the bottom</Label>
      </Win>
      <Win from={L3} to={L4}>
        <Eq x={960} y={185} tex={T`k \text{ and } 84 - k \text{ share the same factors with } 84`} start={at(scene, 3, 0.1)} size={64} />
        <Eq x={500} y={380} tex={T`\text{6 and 84: both} \div 6`} start={at(scene, 3, 0.45)} size={64} />
        <Eq x={1400} y={380} tex={T`\text{78 and 84: both} \div 6`} start={at(scene, 3, 0.65)} size={64} />
        <Label x={960} y={600} start={at(scene, 3, 0.85)} size={64} color={OK} weight={900}>so both reduce by the same amount</Label>
      </Win>
      <Win from={L4} to={L5}>
        <Eq x={960} y={290} tex={T`\text{tops} = \textcolor{#7b61ff}{\tfrac{1}{2}} \times \text{bottoms}`} start={at(scene, 4, 0.45)} size={130} />
        <Label x={960} y={520} start={at(scene, 4, 0.55)} size={60} color={C.muted} weight={900}>over the whole list</Label>
      </Win>
      <Win from={L5} to={L6}>
        <FChip x={700} y={320} a={42} b={84} start={at(scene, 5, 0.1)} ra={1} rb={2} swap={at(scene, 5, 0.3)} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={800}>
          <path d="M 640 310 C 580 200, 820 200, 760 310" stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" opacity={ease(f, at(scene, 5, 0.4), 10)} />
          <path d="M 750 288 L 760 311 L 736 309" stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, at(scene, 5, 0.4), 10)} />
        </svg>
        <Label x={1250} y={340} start={at(scene, 5, 0.4)} size={60} color={VIO} weight={900}>its own partner</Label>
        <Eq x={960} y={580} tex={T`1 = \tfrac{1}{2} \times 2`} start={at(scene, 5, 0.7)} size={120} color={OK} />
      </Win>
      <Win from={L6}>
        <Label x={500} y={140} start={L6} size={50} color={C.muted} weight={900}>bucket × how many</Label>
        {TABLE.map(([m, c], i) => (
          <TRow key={m} x={i < 7 ? 80 : 600} y={i < 7 ? ry(i) : ry(i - 7)} m={m} c={c} start={rowT[i]} />
        ))}
        <Label x={1500} y={150} start={L8} size={54} color={C.muted} weight={900}>the bottoms add to</Label>
        <Eq x={1500} y={230} tex={T`3310`} start={at(scene, 8, 0.15)} size={150} />
        <Eq x={1500} y={440} tex={T`\div 2`} start={at(scene, 8, 0.45)} size={110} color={VIO} />
        <Eq x={1500} y={570} tex={T`= 1655`} start={at(scene, 8, 0.65)} size={150} color={OK} />
        <Chip x={700} y={745} start={at(scene, 9, 0.2)} color={VIO} size={52}>Pairs up to 1? Count the buckets, don't list them</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const t1 = at(scene, 1), t3 = at(scene, 3), t4 = at(scene, 4), t5 = at(scene, 5);
  const head = (start: number, txt: string) => <Chip x={960} y={185} start={start} color={RED} size={64}>{txt}</Chip>;
  const CX = 170, CY = 160, CW = 1580, CH = 660;
  return (
    <>
      <Win from={0} to={t1}>
        <Card x={CX} y={CY} w={CW} h={CH} start={0} />
        {head(at(scene, 0, 0.05), 'Choice E · 3486')}
        <Eq x={960} y={310} tex={T`1 + 2 + \dots + 83 = 3486`} start={at(scene, 0, 0.3)} size={100} />
        <Label x={960} y={500} start={at(scene, 0, 0.7)} size={80} color={RED} weight={900}>forgot to reduce</Label>
        <Eq x={960} y={640} tex={T`\tfrac{6}{84} \text{ counted as } 6`} start={at(scene, 0, 0.85)} size={80} color={C.muted} />
      </Win>
      <Win from={t1} to={t3}>
        <Card x={CX} y={CY} w={CW} h={CH} start={t1} />
        {head(t1 + 6, 'Choice C · 1743')}
        <Eq x={960} y={300} tex={T`3486 \div 2 = 1743`} start={at(scene, 1, 0.4)} size={120} />
        <Eq x={600} y={520} tex={T`\dfrac{5}{84} = \dfrac{5}{84}`} start={at(scene, 2, 0.35)} size={76} />
        <Label x={1000} y={590} start={at(scene, 2, 0.6)} size={64} color={RED} weight={900} center={false}>5 stays 5, not halved</Label>
      </Win>
      <Win from={t3} to={t4}>
        <Card x={CX} y={CY} w={CW} h={CH} start={t3} />
        {head(t3 + 6, 'Choice D · 3310')}
        <Eq x={960} y={310} tex={T`\text{sum of the bottoms} = 3310`} start={at(scene, 3, 0.25)} size={96} />
        <Label x={960} y={520} start={at(scene, 3, 0.7)} size={90} color={RED} weight={900}>forgot to halve</Label>
      </Win>
      <Win from={t4}>
        <Card x={CX} y={CY} w={CW} h={CH} start={t4} />
        {head(t4 + 6, 'Choice A · 1654')}
        <Eq x={500} y={300} tex={T`\tfrac{1}{84} + \tfrac{83}{84}`} start={at(scene, 4, 0.2)} size={60} />
        <Eq x={960} y={300} tex={T`\tfrac{2}{84} + \tfrac{82}{84}`} start={at(scene, 4, 0.3)} size={60} />
        <Eq x={1260} y={300} tex={T`\dots`} start={at(scene, 4, 0.35)} size={60} />
        <Eq x={1540} y={300} tex={T`\tfrac{41}{84} + \tfrac{43}{84}`} start={at(scene, 4, 0.4)} size={60} />
        <Eq x={600} y={440} tex={T`41 \text{ pairs} \to 1654`} start={at(scene, 4, 0.55)} size={80} />
        <div style={{ position: 'absolute', left: 1180, top: 420, opacity: 0.4 }}>
          <Chip x={0} y={0} start={at(scene, 4, 0.7)} color={MET} soft center={false} size={60}><Tex tex={T`\dfrac{42}{84} = \dfrac{1}{2}`} size={60} color={MET} /></Chip>
        </div>
        <Label x={1450} y={585} start={at(scene, 4, 0.8)} size={52} color={RED} weight={900}>left out</Label>
        <Eq x={960} y={640} tex={T`1654 + \textcolor{#21c45d}{1} = \textcolor{#21c45d}{1655}`} start={at(scene, 5, 0.3)} size={110} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VSX = [170, 440, 710, 980, 1250, 1520, 1790];
const VSTRIP: number[] = [1, 2, 3, 0, 34, 35];
const VariantStrip: React.FC<{ y: number; gap?: number }> = ({ y, gap = 330 }) => (
  <>
    {[1, 2, 3, 6, 0, 35].map((a, i) => (a === 0 ? <Dots key={i} x={170 + i * gap} y={y} start={0} /> : <FChip key={i} x={170 + i * gap} y={y} a={a} b={36} size={54} start={i * 2} />))}
  </>
);
void VSX;
void VSTRIP;
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56} center={false}>Your turn!</Chip>
    <VariantStrip y={300} />
    <Label x={960} y={500} start={at(scene, 0, 0.5)} size={68} color={C.ink} weight={900}>write each one in lowest terms</Label>
    <Chip x={960} y={640} start={at(scene, 1, 0.1)} color={VIO} size={68}>sum of the 35 numerators = ?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={170} start={0} color={GRN} size={56} center={false}>Your turn!</Chip>
    <VariantStrip y={300} gap={230} />
    <Label x={500} y={560} start={0} size={60} color={C.ink} weight={900}>sum of the 35 numerators = ?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={690} tick={TICK} />
  </>
);

const VM: [number, number][] = [[2, 1], [3, 2], [4, 2], [6, 2], [9, 6], [12, 4], [18, 6], [36, 12]];
const VarSol: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  return (
    <>
      {VM.map(([m, c], i) => {
        const col = COL[m] ?? '#5b6b8a';
        return (
          <BucketBox key={m} x={51 + i * 229} y={175} w={215} h={310} m={m} color={col} start={at(scene, 0, 0.15 + 0.09 * i)} hs={86}>
            {(
              <VCardBody m={m} c={c} col={col} s1={at(scene, 1, 0.1 + 0.08 * i)} s2={at(scene, 2, 0.12 + 0.09 * i)} />
            )}
          </BucketBox>
        );
      })}
      <Win from={L1} to={L3}>
        <Eq x={960} y={580} tex={T`1+2+2+2+6+4+6+12 = 35`} start={at(scene, 1, 0.7)} size={72} />
        <Tick x={960} y={690} start={at(scene, 1, 0.85)}>every fraction is in</Tick>
      </Win>
      <Win from={L3}>
        <Eq x={960} y={550} tex={T`2+6+8+12+54+48+108+432 = 670`} start={at(scene, 3, 0.2)} size={72} />
        <Eq x={960} y={670} tex={T`670 \div 2 = 335`} start={at(scene, 3, 0.55)} size={130} color={OK} />
        <Chime start={lineEnd(scene, 3)} />
      </Win>
    </>
  );
};
const VCardBody: React.FC<{ m: number; c: number; col: string; s1: number; s2: number }> = ({ m, c, col, s1, s2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ textAlign: 'center', fontWeight: 900 }}>
      {f >= s1 && <div style={{ fontSize: 56, color: C.ink, marginTop: 20, opacity: ease(f, s1, 8) }}>× {c}</div>}
      {f >= s2 && <div style={{ fontSize: 66, color: col, marginTop: 14, opacity: ease(f, s2, 8) }}>= {m * c}</div>}
    </div>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Win from={0} to={L1}>
        <Eq x={960} y={210} tex={T`\dfrac{a}{m} + \dfrac{b}{m} = 1 \;\Rightarrow\; a + b = m`} start={at(scene, 0, 0.15)} size={110} />
        <Label x={960} y={520} start={at(scene, 0, 0.5)} size={64} color={GRN} weight={900} w={1600}>in lowest terms: the same bottom m, and the tops add up to m</Label>
      </Win>
      <Win from={L1} to={INF}>
        <Eq x={960} y={210} tex={T`\text{tops} = \textcolor{#7b61ff}{\tfrac{1}{2}} \times \text{bottoms}`} start={at(scene, 1, 0.1)} size={120} />
        <Label x={960} y={470} start={at(scene, 1, 0.55)} size={64} color={C.ink} weight={900}>keep the middle <Tex tex={T`\tfrac{1}{2}`} size={64} /></Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-buckets': SolBuckets,
  'sol1-small': SolSmall,
  'sol1-big': SolBig,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): rows of fraction chips and 6/84 → 1/14. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="u" style={{ color: RED }}>3486?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <FChip x={110} y={40} a={1} b={84} start={-30} />
      <FChip x={330} y={40} a={2} b={84} start={-30} />
      <FChip x={550} y={40} a={3} b={84} start={-30} />
      <FChip x={110} y={240} a={6} b={84} start={-30} />
      <div style={{ position: 'absolute', left: 196, top: 258, fontSize: 90, fontWeight: 900, color: GRN }}>→</div>
      <FChip x={345} y={240} a={1} b={14} start={-30} color={GRN} />
      <FChip x={560} y={240} a={42} b={84} start={-30} />
      <Dots x={110} y={420} start={-30} />
      <FChip x={330} y={440} a={12} b={84} start={-30} />
      <FChip x={550} y={440} a={83} b={84} start={-30} />
    </div>
  </ThumbFrame>
);

export type { Scene };
