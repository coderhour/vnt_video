import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-three-records-of-seven';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = '#0cc281';
const GOLD = '#f5b301';
const SLATE = '#94a3b8';
const VIO = '#7b61ff';
const RED = '#ef4343';
const OK = '#21c45d';
const INK = '#1e293b';

const HOOK_L = [4, 2, 1, 7, 3, 6, 5]; // 2 records
const HOOK_R = [3, 1, 5, 2, 4, 7, 6]; // 3 records
const CASE_A = [1, 4, 2, 7, 3, 6, 5];
const CASE_B = [3, 2, 5, 1, 4, 7, 6];
const EX = [2, 5, 7, 1, 6, 3, 4];
const VAR = [4, 2, 1, 6, 3, 5];
const DEMO = [2, 3, 1];
const isRec = (o: number[], i: number) => o.slice(0, i).every((h) => h < o[i]);

const starPts = (cx: number, cy: number, r: number) =>
  range(10).map((k) => { const a = -Math.PI / 2 + (k * Math.PI) / 5; const rr = k % 2 ? r * 0.45 : r; return `${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`; }).join(' ');

const StarI: React.FC<{ s?: number; color?: string }> = ({ s = 44, color = GOLD }) => (
  <svg width={s} height={s} viewBox="-50 -50 100 100" style={{ display: 'inline-block', verticalAlign: 'middle' }}>
    <polygon points={starPts(0, 0, 46)} fill={color} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
  </svg>
);

// ---------- small helpers ----------

const Tx: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 60, color }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * o }}>
      {children}
    </Text>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string; fill?: string }> = ({ x, y, w, h, start, end, border, fill = C.card }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: fill, borderRadius: 24, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 22px rgba(30,40,80,0.07)', opacity: ease(f, start, 10) * o }} />;
};

const Fade: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- the row of bars ----------

type BarFx = {
  enter?: number; // walks in from the left starting at this frame
  star?: number | null; // gold star pops at this frame
  pulse?: number; // star pulse frame
  purple?: boolean;
  op?: (f: number) => number;
  slot?: (f: number) => number;
  lift?: (f: number) => number;
  cross?: number; // grey X over the bar from this frame
};
type RowProps = {
  order: number[]; x0: number; base: number; bw: number; gap: number; unit: number; hmin: number;
  label?: number; fx: (i: number) => BarFx; spots?: number; spotOp?: (f: number) => number; starR?: number; o?: number;
};

const Row: React.FC<RowProps> = ({ order, x0, base, bw, gap, unit, hmin, label = 48, fx, spots, spotOp, starR, o = 1 }) => {
  const f = useCurrentFrame();
  const n = order.length;
  const r = starR ?? Math.max(18, bw * 0.3);
  const pitch = bw + gap;
  const bars = order.map((h, i) => {
    const e = fx(i);
    const en = e.enter === undefined ? 1 : ease(f, e.enter, 16);
    const slot = e.slot ? e.slot(f) : i;
    const x = x0 + slot * pitch - (1 - en) * 280;
    const hh = hmin + unit * h;
    const lf = e.lift ? e.lift(f) : 0;
    const y = base - hh - lf;
    const op = (e.enter === undefined ? 1 : ease(f, e.enter, 8)) * (e.op ? e.op(f) : 1);
    const g = e.star != null && !e.purple ? ease(f, e.star, 8) : 0;
    return { h, i, e, x, y, hh, op, g };
  });
  return (
    <g opacity={o}>
      <line x1={x0 - 24} x2={x0 + n * pitch - gap + 24} y1={base + 3} y2={base + 3} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
      {spots !== undefined && range(n).map((i) => (
        <text key={i} x={x0 + i * pitch + bw / 2} y={base + 62} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.muted} opacity={ease(f, spots, 10) * (spotOp ? spotOp(f) : 1)}>{i + 1}</text>
      ))}
      {bars.map(({ h, i, e, x, y, hh, op, g }) => (
        <g key={i} opacity={op}>
          <rect x={x} y={y} width={bw} height={hh} rx={Math.min(18, bw / 3)} fill={e.purple ? VIO : SLATE} />
          <rect x={x} y={y} width={bw} height={hh} rx={Math.min(18, bw / 3)} fill={GREEN} opacity={g} />
          <text x={x + bw / 2} y={y + hh - label * 0.7} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={label} fill={g > 0.5 || e.purple ? '#fff' : INK}>{h}</text>
          {e.cross !== undefined && f >= e.cross && (
            <g stroke="#64748b" strokeWidth={12} strokeLinecap="round" opacity={ease(f, e.cross, 8)}>
              <line x1={x + bw / 2 - 26} y1={y - 76} x2={x + bw / 2 + 26} y2={y - 24} />
              <line x1={x + bw / 2 + 26} y1={y - 76} x2={x + bw / 2 - 26} y2={y - 24} />
            </g>
          )}
        </g>
      ))}
      {bars.map(({ i, e, x, y, op }) => {
        if (e.star == null || f < e.star) return null;
        const cx = x + bw / 2;
        const cy = y - r - 10;
        const pu = e.pulse !== undefined && f >= e.pulse ? 1 + 0.45 * Math.sin(Math.min(1, (f - e.pulse) / 30) * Math.PI) : 1;
        return (
          <g key={i} opacity={op} transform={`translate(${cx} ${cy}) scale(${pop(f, e.star) * pu}) translate(${-cx} ${-cy})`}>
            <polygon points={starPts(cx, cy, r)} fill={GOLD} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};

const walk = (order: number[], a: number, b: number): ((i: number) => BarFx) => (i) => {
  const en = a + ((b - a) * i) / Math.max(1, order.length - 1);
  return { enter: en, star: isRec(order, i) ? en + 14 : null };
};
const still = (order: number[], at0 = -30, which?: number[]): ((i: number) => BarFx) => (i) => ({ star: isRec(order, i) && (!which || which.includes(i)) ? at0 : null });

// ---------- choices ----------

const QCH = ['\\dfrac{7}{48}', '\\dfrac{5}{16}', '\\dfrac{29}{90}', '\\dfrac{7}{20}', '\\dfrac{3}{7}'];

const ChoiceGrid: React.FC<{ x: number; y: number; start: (i: number) => number; green?: number }> = ({ x, y, start, green }) => {
  const f = useCurrentFrame();
  return (
    <>
      {QCH.map((c, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const s = start(i);
        const hl = f >= s && f < s + 40;
        const isC = green !== undefined && i === 2 && f >= green;
        return (
          <div key={i} style={{ ...fadeUp(f, s, 10), position: 'absolute', left: x + col * 300, top: y + row * 170, width: 280, height: 150, background: isC ? OK : C.card, borderRadius: 20, padding: '0 24px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, border: `5px solid ${hl ? VIO : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', color: isC ? '#fff' : C.ink }}>
            <span style={{ color: isC ? '#fff' : C.muted, fontSize: 44, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
          </div>
        );
      })}
    </>
  );
};

// ---------- scenes ----------

const WIDE = { bw: 90, gap: 20, unit: 40, hmin: 60, label: 52 };

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.05 * Math.sin(Math.max(0, f - at(scene, 1, 0.1)) / 5);
  return (
    <>
      <Stage>
        <Row order={HOOK_L} x0={80} base={600} {...WIDE} fx={still(HOOK_L)} />
        <Row order={HOOK_R} x0={1020} base={600} {...WIDE} fx={still(HOOK_R)} />
      </Stage>
      <Words x={80} y={128} start={0} size={56} w={770} color={C.ink} weight={900}>2 records</Words>
      <Words x={1020} y={128} start={0} size={56} w={770} color={C.ink} weight={900}>3 records</Words>
      <Words x={900} y={300} start={0} size={150} w={120} color={VIO} weight={900} align="center">?</Words>
      <Words x={960} y={655} start={at(scene, 0, 0.45)} size={80} w={1600} align="center" weight={900}>Which is more likely?</Words>
      <div style={{ position: 'absolute', left: 960 - 190, top: 765, width: 380, textAlign: 'center', opacity: ease(f, at(scene, 1, 0.1), 12), transform: `scale(${pulse})`, background: VIO, color: '#fff', borderRadius: 999, padding: '8px 0', fontSize: 58, fontWeight: 900 }}>Guess now!</div>
    </>
  );
};

const SMALL = { x0: 100, base: 760, bw: 70, gap: 16, unit: 28, hmin: 50, label: 48 };

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w0 = at(scene, 0, 0.35);
  const w1 = at(scene, 2, 0.15);
  const base = walk(HOOK_R, w0, w1);
  return (
    <>
      <Card x={80} y={120} w={1760} h={310} start={2} />
      <Words x={120} y={138} start={at(scene, 0, 0.1)} size={44} w={1680} weight={700}>Seven people of different heights walk into a room one at a time, in random order.</Words>
      <div style={{ position: 'absolute', left: 120, top: 203, fontSize: 44, fontWeight: 700, width: 1680, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        A person is a <Mark on={at(scene, 1, 0.5)}>record</Mark> if they are taller than everyone who came in before.
      </div>
      <Words x={120} y={268} start={at(scene, 2, 0.1)} size={44} w={1680} weight={700}>The first person is always a record.</Words>
      <div style={{ position: 'absolute', left: 120, top: 333, fontSize: 48, fontWeight: 800, width: 1680, ...fadeUp(f, at(scene, 3, 0.1)) }}>
        What is the probability that <Mark on={at(scene, 3, 0.55)}>exactly 3 of the 7 are records</Mark>?
      </div>
      <Stage>
        <Row order={HOOK_R} {...SMALL} spots={w0} fx={(i) => ({ ...base(i), pulse: i === 0 ? at(scene, 2, 0.2) : undefined })} />
      </Stage>
      <ChoiceGrid x={860} y={480} start={(i) => [at(scene, 4, 0.05), at(scene, 4, 0.37), at(scene, 4, 0.68), at(scene, 5, 0.05), at(scene, 5, 0.5)][i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const recFrames: Record<number, number> = { 0: at(scene, 0, 0.2), 2: at(scene, 0, 0.45), 5: at(scene, 0, 0.7) };
  return (
    <>
      <Stage>
        <Row order={HOOK_R} x0={90} base={700} bw={90} gap={24} unit={40} hmin={60} label={52} fx={(i) => ({ star: recFrames[i] !== undefined ? recFrames[i] : null })} />
        {f > 0 && <polygon points={starPts(1010, 262, 36)} fill={GOLD} stroke="#fff" strokeWidth={3} opacity={ease(f, at(scene, 0, 0.1), 10)} />}
      </Stage>
      <Words x={1070} y={228} start={at(scene, 0, 0.15)} size={52} w={560} color={C.ink} weight={900}>tallest so far</Words>
      <Tx x={960} y={370} start={at(scene, 1, 0.1)} tex={'5040 = 7 \\times 6 \\times 5 \\times 4 \\times 3 \\times 2 \\times 1'} size={50} />
      <div style={{ position: 'absolute', left: 960, top: 500, opacity: ease(f, at(scene, 1, 0.6), 12), background: VIO, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>
        goal: exactly 3 <StarI s={56} color="#fff" />
      </div>
    </>
  );
};

const makePause = (text: React.ReactNode, withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, width: 1000, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 46, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        {text}
      </div>
      {withChoices && <ChoiceGrid x={120} y={500} start={() => 10} />}
      <Countdown scene={scene} seconds={5} x={1530} y={480} tick={TICK} />
    </>
  );
};

// --- Solution 1 ---

const DemoRow = { x0: 120, base: 470, bw: 100, gap: 30, unit: 80, hmin: 60, label: 52 };
const GhostBar: React.FC<{ x: number; base: number; h: number; text: string; lit: boolean; start: number }> = ({ x, base, h, text, lit, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <g opacity={o}>
      <rect x={x} y={base - h} width={90} height={h} rx={16} fill={lit ? 'rgba(12,194,129,0.25)' : 'none'} stroke={lit ? GREEN : SLATE} strokeWidth={lit ? 7 : 5} strokeDasharray={lit ? undefined : '14 10'} />
      <text x={x + 45} y={base + 52} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={40} fill={lit ? GREEN : C.muted}>{text}</text>
    </g>
  );
};

const Sol1Ranks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = [at(scene, 0, 0.35), at(scene, 1, 0.3), at(scene, 2, 0.1)];
  const sp = DemoRow.x0 + 7 * (DemoRow.bw + DemoRow.gap);
  void sp;
  const cnt = at(scene, 2, 0.6);
  const pitch = DemoRow.bw + DemoRow.gap;
  const gb = 440; // ghost baseline
  return (
    <>
      <Stage>
        <Row order={DEMO} {...DemoRow} spots={e[0]} fx={(i) => ({ enter: e[i] })} />
        {range(7).slice(3).map((i) => (
          <text key={i} x={DemoRow.x0 + i * pitch + DemoRow.bw / 2} y={DemoRow.base + 62} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.muted} opacity={ease(f, e[0], 10)}>{i + 1}</text>
        ))}
        {/* ghost options: line 1 two, line 2 three */}
        {f < at(scene, 2, 0) && (
          <g>
            <GhostBar x={1130} base={gb} h={120} text="shorter" lit={false} start={at(scene, 1, 0.45)} />
            <GhostBar x={1290} base={gb} h={240} text="taller" lit start={at(scene, 1, 0.45)} />
          </g>
        )}
        {f >= at(scene, 2, 0) && (
          <g>
            <GhostBar x={1090} base={gb} h={90} text="shortest" lit start={at(scene, 2, 0.45)} />
            <GhostBar x={1250} base={gb} h={170} text="middle" lit={false} start={at(scene, 2, 0.45)} />
            <GhostBar x={1410} base={gb} h={250} text="tallest" lit={false} start={at(scene, 2, 0.45)} />
          </g>
        )}
      </Stage>
      <Words x={DemoRow.x0 - 10} y={150} start={e[0] + 10} end={at(scene, 1, 0)} size={44} w={500} color={VIO} weight={900}>rank 1 of 1</Words>
      <Words x={1100} y={140} start={at(scene, 1, 0.4)} end={at(scene, 2, 0)} size={44} w={700} color={VIO} weight={900}>2 options</Words>
      <Words x={1100} y={140} start={at(scene, 2, 0.4)} size={44} w={700} color={VIO} weight={900}>3 options</Words>
      {range(7).map((k) => (
        <Words key={k} x={DemoRow.x0 + k * pitch + DemoRow.bw / 2} y={575} start={cnt + k * 4} size={56} w={pitch} color={VIO} weight={900} align="center">{String(k + 1)}</Words>
      ))}
      <Words x={DemoRow.x0 - 10} y={650} start={cnt} end={at(scene, 3, 0)} size={40} w={900} color={C.muted}>options for each spot</Words>
      <Tx x={DemoRow.x0} y={685} start={at(scene, 3, 0.25)} tex={'1 \\times 2 \\times 3 \\times 4 \\times 5 \\times 6 \\times 7 = 5040'} size={60} />
      <div style={{ position: 'absolute', left: 1180, top: 600, opacity: ease(f, at(scene, 3, 0.55), 12), fontSize: 44, fontWeight: 900, color: GREEN }}>each order ↔ one list of ranks</div>
    </>
  );
};

const SP = (k: number) => 480 + k * 190;
const SpotHeader: React.FC<{ start: number; n?: number; y?: number }> = ({ start, n = 7, y = 285 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: 60, top: y, fontSize: 44, fontWeight: 800, color: C.muted }}>spot</div>
      {range(n).map((k) => (
        <div key={k} style={{ position: 'absolute', left: SP(k) - 75, top: y - 10, width: 150, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.muted }}>{k + 1}</div>
      ))}
    </div>
  );
};
const CBox: React.FC<{ k: number; y: number; text: string; start: number; color?: string; strike?: number; glow?: number; h?: number }> = ({ k, y, text, start, color = GOLD, strike, glow, h = 100 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const gl = glow !== undefined ? ease(f, glow, 10) : 0;
  const st = strike !== undefined ? ease(f, strike, 8) : 0;
  return (
    <div style={{ ...fadeUp(f, start, 10), position: 'absolute', left: SP(k) - 75, top: y, width: 150, height: h, background: gl > 0.5 ? 'rgba(12,194,129,0.18)' : C.card, borderRadius: 20, border: `5px solid ${gl > 0.5 ? GREEN : color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, boxSizing: 'border-box', color: st > 0.5 ? C.muted : C.ink }}>
      {text}
      {st > 0 && <div style={{ position: 'absolute', left: 8, right: 8, top: h / 2 - 3, height: 8, borderRadius: 4, background: RED, transform: `scaleX(${st})`, transformOrigin: 'left' }} />}
    </div>
  );
};
const SideLabel: React.FC<{ y: number; start: number; color: string; children: React.ReactNode }> = ({ y, start, color, children }) => (
  <Words x={40} y={y} start={start} size={42} w={380} color={color} weight={900}>{children}</Words>
);

const BigStar: React.FC<{ cx: number; cy: number; start: number; r?: number }> = ({ cx, cy, start, r = 36 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}><polygon points={starPts(cx, cy, r)} fill={GOLD} stroke="#fff" strokeWidth={3} strokeLinejoin="round" /></g>;
};

const Sol1Stars: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const br = ease(f, at(scene, 2, 0.5), 12);
  return (
    <>
      <SpotHeader start={4} />
      <SideLabel y={395} start={at(scene, 0, 0.05)} color={GOLD}>gets a ★ <span style={{ fontSize: 34 }}>(record)</span></SideLabel>
      {range(7).map((k) => <CBox key={k} k={k} y={370} text="1" start={at(scene, 0, 0.15 + (0.7 * k) / 6)} />)}
      <SideLabel y={525} start={at(scene, 1, 0.05)} color={RED}>miss</SideLabel>
      {range(7).map((k) => <CBox key={k} k={k} y={500} text={k === 0 ? '—' : String(k)} color={k === 0 ? C.line : SLATE} start={at(scene, 1, 0.12 + (0.78 * k) / 6)} />)}
      <Stage>
        <BigStar cx={SP(0)} cy={225} start={at(scene, 2, 0.1)} r={42} />
        {br > 0 && (
          <g opacity={br} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={`M ${SP(1) - 75} 265 L ${SP(1) - 75} 235 L ${SP(6) + 75} 235 L ${SP(6) + 75} 265`} />
          </g>
        )}
      </Stage>
      <Words x={(SP(1) + SP(6)) / 2} y={150} start={at(scene, 2, 0.5)} size={54} w={SP(6) - SP(1) + 150} color={VIO} weight={900} align="center">pick 2 more <StarI s={52} /></Words>
    </>
  );
};

const Sol1Example: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ex = { x0: SP(0) - 50, base: 690, bw: 100, gap: 90, unit: 16, hmin: 40, label: 48 };
  const rule = at(scene, 2, 0.05);
  const bo = 1 - ease(f, rule, 10);
  return (
    <>
      <SpotHeader start={0} />
      <Stage>
        {[0, 1, 2].map((k) => <BigStar key={k} cx={SP(k)} cy={225} start={at(scene, 0, 0.1 + 0.2 * k)} r={42} />)}
        <Row order={EX} {...ex} o={bo} fx={walk(EX, at(scene, 0, 0.3), at(scene, 0, 0.7))} />
      </Stage>
      <SideLabel y={375} start={at(scene, 1, 0.02)} color={RED}>miss</SideLabel>
      {range(7).map((k) => (
        <CBox key={k} k={k} y={350} text={k === 0 ? '—' : String(k)} color={k === 0 ? C.line : SLATE} start={at(scene, 1, 0.02)}
          strike={k === 1 ? at(scene, 1, 0.15) : k === 2 ? at(scene, 1, 0.3) : undefined} glow={k >= 3 ? at(scene, 1, 0.45) : undefined} />
      ))}
      <div style={{ opacity: bo }}>
        <Tx x={600} y={735} start={at(scene, 1, 0.6)} end={rule} tex={'3 \\times 4 \\times 5 \\times 6 = 360'} size={64} color={GREEN} />
      </div>
      <Card x={140} y={520} w={1640} h={300} start={rule} border={VIO} />
      <Words x={190} y={545} start={rule + 4} size={54} w={1560} weight={900}>spot k misses in k − 1 ways</Words>
      <Words x={190} y={635} start={at(scene, 2, 0.35)} size={52} w={1560} color={VIO} weight={900}>cut the misses under the two stars</Words>
      <Words x={190} y={725} start={at(scene, 2, 0.6)} size={52} w={1560} color={GREEN} weight={900}>multiply the rest</Words>
    </>
  );
};

const TRI = [[360, 240, 180, 144, 120], [120, 90, 72, 60], [60, 48, 40], [36, 30], [24]];
const SUMS = [1044, 342, 148, 66, 24];

const Sol1Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sumAt = [at(scene, 1, 0.15), at(scene, 1, 0.45), at(scene, 1, 0.75), at(scene, 2, 0.2), at(scene, 2, 0.4)];
  const total = at(scene, 2, 0.75);
  const chim = at(scene, 4, 0.92);
  let idx = 0;
  const cx0 = 100;
  return (
    <>
      {TRI.map((row, r) => row.map((v, c) => {
        const a = r + 1;
        const b = a + c + 1;
        const st = at(scene, 0, 0.08 + (0.85 * idx++) / 14);
        return (
          <div key={`${r}-${c}`} style={{ ...fadeUp(f, st, 10), position: 'absolute', left: cx0 + c * 205, top: 130 + r * 135, width: 190, height: 118, background: C.card, borderRadius: 18, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', textAlign: 'center', display: f < st ? 'none' : 'block' }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: C.muted, marginTop: 6 }}>cut {a},{b}</div>
            <div style={{ fontSize: 58, fontWeight: 900, lineHeight: 1.05 }}>{v}</div>
          </div>
        );
      }))}
      {SUMS.map((s, r) => (
        <Words key={r} x={cx0 + 5 * 205 + 20} y={160 + r * 135} start={sumAt[r]} size={56} w={300} color={VIO} weight={900}>= {s}</Words>
      ))}
      <Words x={1500} y={135} start={total} size={40} w={380} color={C.muted}>total orders</Words>
      <Words x={1500} y={180} start={total} size={84} w={380} color={VIO} weight={900}>1624</Words>
      <Tx x={1500} y={330} start={at(scene, 3, 0.2)} tex={'P = \\dfrac{1624}{5040}'} size={60} />
      <Tx x={1500} y={510} start={at(scene, 4, 0.15)} tex={'\\div 56 \\rightarrow \\dfrac{29}{90}'} size={60} color={OK} />
      {f >= chim - 4 && (
        <div style={{ position: 'absolute', left: 1500, top: 680, width: 380, height: 160, background: OK, borderRadius: 24, color: '#fff', display: 'flex', alignItems: 'center', gap: 20, padding: '0 28px', boxSizing: 'border-box', transform: `scale(${pop(f, chim - 4)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', fontSize: 56, fontWeight: 900 }}>
          <span style={{ opacity: 0.9, fontSize: 48 }}>C</span><Tex tex={'\\dfrac{29}{90}'} size={60} color="#fff" />
        </div>
      )}
      <Chime start={chim} />
    </>
  );
};

// --- Solution 2 ---

const S2 = { x0: 520, base: 620, bw: 100, gap: 30, unit: 36, hmin: 50, label: 52 };

const Sol2Shortest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const aOut = at(scene, 3, 0);
  const aOp = 1 - ease(f, aOut, 10);
  const pFade = ease(f, at(scene, 2, 0.75), 14);
  const bOn = at(scene, 3, 0.05);
  const tx = at(scene, 3, 0.45);
  const lift = at(scene, 3, 0.6);
  const shift = at(scene, 3, 0.78);
  const pitch = S2.bw + S2.gap;
  const ghost = range(6).map((k) => at(scene, 4, 0.25 + (0.6 * k) / 5));
  const stripOn = at(scene, 4, 0.02);
  return (
    <>
      <Stage>
        <g opacity={aOp}>
          <Row order={CASE_A} {...S2} spots={0} fx={(i) => ({ purple: CASE_A[i] === 1, star: [0, 1, 3].includes(i) ? (i === 0 ? at(scene, 1, 0.55) : at(scene, 1, 0.65 + 0.12 * (i === 1 ? 0 : 1))) : null, op: (ff) => (CASE_A[i] === 1 ? 1 - ease(ff, at(scene, 2, 0.75), 14) : 1) })} />
        </g>
        {/* the box around the other six (case A) */}
        {f >= at(scene, 2, 0.1) && (
          <rect x={S2.x0 + pitch - 14} y={S2.base - 50 - 36 * 7 - 70} width={6 * pitch - S2.gap + 28} height={50 + 36 * 7 + 70 + 12} rx={26} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="16 12" opacity={ease(f, at(scene, 2, 0.1), 12) * aOp} />
        )}
        <g opacity={ease(f, bOn, 10) * (1 - ease(f, at(scene, 4, 0), 10) * 0)}>
          <Row order={CASE_B} {...S2} spots={bOn}
            o={ease(f, bOn, 10)}
            fx={(i) => ({
              purple: CASE_B[i] === 1,
              star: [0, 2, 5].includes(i) ? at(scene, 3, 0.2 + 0.08 * [0, 2, 5].indexOf(i)) : null,
              cross: CASE_B[i] === 1 ? tx : undefined,
              lift: CASE_B[i] === 1 ? (ff) => 170 * ease(ff, lift, 14) : undefined,
              op: CASE_B[i] === 1 ? (ff) => 1 - ease(ff, lift + 12, 14) : undefined,
              slot: i > 3 ? (ff) => i - ease(ff, shift, 14) : undefined,
            })}
            spotOp={(ff) => 1 - ease(ff, stripOn, 10)} />
        </g>
        {f >= stripOn && range(7).map((k) => (
          <g key={k} opacity={ease(f, stripOn, 10)}>
            <rect x={S2.x0 + k * pitch} y={690} width={S2.bw} height={84} rx={16} fill={k === 0 ? C.line : f >= ghost[k - 1] ? VIO : 'none'} stroke={k === 0 ? C.line : VIO} strokeWidth={5} strokeDasharray={k > 0 && f < ghost[k - 1] ? '12 9' : undefined} />
            <text x={S2.x0 + k * pitch + S2.bw / 2} y={734} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={k === 0 || f < ghost[k - 1] ? C.muted : '#fff'}>{k + 1}</text>
          </g>
        ))}
      </Stage>
      <Words x={960} y={140} start={at(scene, 0, 0.4)} end={at(scene, 1, 0)} size={54} w={1600} color={VIO} weight={900} align="center">the shortest person is purple</Words>
      <Words x={960} y={140} start={at(scene, 1, 0.1)} end={aOut} size={54} w={1600} color={C.ink} weight={900} align="center">case A: the shortest walks in first</Words>
      <Words x={S2.x0 + 3.5 * (S2.bw + S2.gap)} y={730} start={at(scene, 2, 0.3)} end={aOut} size={52} w={1100} color={VIO} weight={900} align="center">other 6: 2 <StarI s={52} /></Words>
      <Words x={960} y={140} start={bOn + 4} end={at(scene, 4, 0)} size={54} w={1600} color={C.ink} weight={900} align="center">case B: the shortest comes later</Words>
      <Words x={960} y={140} start={at(scene, 4, 0.02)} size={54} w={1600} color={VIO} weight={900} align="center">6 people, 3 <StarI s={52} /></Words>
      <Words x={1470} y={560} start={ghost[0]} size={120} w={400} color={VIO} weight={900}>×{Math.max(1, ghost.filter((g) => f >= g).length)}</Words>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Sol2Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.1);
  const bx = (x: number, a: string, b: string, col: string, st: number) => (
    <div style={{ ...fadeUp(f, st, 12), position: 'absolute', left: x, top: 150, width: 300, height: 170, background: C.card, border: `5px solid ${col}`, borderRadius: 24, textAlign: 'center', fontSize: 52, fontWeight: 900, paddingTop: 22, boxSizing: 'border-box', display: f < st ? 'none' : 'block' }}>
      <div>{a}</div><div style={{ color: col }}>{b} <StarI s={52} /></div>
    </div>
  );
  const op = (x: number, s: string, st: number) => <Words x={x + 55} y={190} start={st} size={80} w={110} align="center" weight={900}>{s}</Words>;
  const arrow = (x1: number, y1: number, x2: number, y2: number, st: number, col: string) => {
    const e = ease(f, st, 14);
    const dx = x2 - x1; const dy = y2 - y1; const L = Math.hypot(dx, dy); const ux = dx / L; const uy = dy / L;
    const ex = x1 + dx * e; const ey = y1 + dy * e;
    return (
      <g opacity={e > 0 ? 1 : 0}>
        <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={col} strokeWidth={9} strokeLinecap="round" />
        {e > 0.9 && <polygon points={`${x2},${y2} ${x2 - ux * 34 - uy * 18},${y2 - uy * 34 + ux * 18} ${x2 - ux * 34 + uy * 18},${y2 - uy * 34 - ux * 18}`} fill={col} />}
      </g>
    );
  };
  const g = at(scene, 1, 0.1);
  const cell = (x: number, y: number, w: number, label: string, col: string, st: number) => (
    <div style={{ ...fadeUp(f, st, 12), position: 'absolute', left: x, top: y, width: w, height: 110, background: C.card, border: `5px solid ${col}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: col, boxSizing: 'border-box' }}>{label}</div>
  );
  return (
    <>
      {bx(110, '7 people', '3', VIO, t0)}
      {op(420, '=', at(scene, 0, 0.3))}
      {bx(540, '6 people', '2', GOLD, at(scene, 0, 0.45))}
      {op(850, '+', at(scene, 0, 0.6))}
      <Words x={960} y={205} start={at(scene, 0, 0.7)} size={70} w={130} weight={900} color={VIO}>6 ×</Words>
      {bx(1100, '6 people', '3', GREEN, at(scene, 0, 0.78))}
      <Words x={690} y={335} start={at(scene, 0, 0.5)} size={40} w={300} color={C.muted} align="center">shortest first</Words>
      <Words x={1250} y={335} start={at(scene, 0, 0.85)} size={40} w={300} color={C.muted} align="center">shortest later</Words>
      {cell(120, 470, 260, 'up-left', GOLD, g)}
      {cell(480, 470, 260, 'above', GREEN, g + 6)}
      {cell(480, 700, 260, 'new', VIO, g + 12)}
      <Stage>
        {arrow(250, 585, 500, 705, at(scene, 1, 0.35), GOLD)}
        {arrow(610, 585, 610, 700, at(scene, 1, 0.45), GREEN)}
      </Stage>
      <Words x={630} y={610} start={at(scene, 1, 0.5)} size={46} w={300} color={GREEN} weight={900}>× old size</Words>
      <Tx x={900} y={510} start={at(scene, 1, 0.55)} tex={'\\text{new} = \\text{up-left}'} size={60} />
      <Tx x={900} y={620} start={at(scene, 1, 0.7)} tex={'\\quad + (\\text{old size}) \\times \\text{above}'} size={60} />
    </>
  );
};

const TAB: (number | null)[][] = [[1, null, null], [1, 1, null], [2, 3, 1], [6, 11, 6], [24, 50, 35], [120, 274, 225]];
const TX = [650, 950, 1250];
const TY = (r: number) => 220 + r * 90;

const TableBase: React.FC<{ rowAt: (r: number) => number; extra?: React.ReactNode; hide?: number; ring?: [number, number, string, number][]; cell7?: { c: number; v: string; at: number; col?: string }[]; label7?: number }> = ({ rowAt, extra, hide, ring = [], cell7 = [], label7 = 1e9 }) => {
  const f = useCurrentFrame();
  const o = hide === undefined ? 1 : 1 - ease(f, hide, 12);
  return (
    <div style={{ opacity: o }}>
      <Words x={60} y={135} start={rowAt(0)} size={46} w={300} color={C.muted}>people</Words>
      {[1, 2, 3].map((k, c) => (
        <div key={k} style={{ position: 'absolute', left: TX[c] - 125, top: 132, width: 250, textAlign: 'center', fontSize: 54, fontWeight: 900, color: GOLD, opacity: ease(f, rowAt(0), 10) }}>{k} <StarI s={50} /></div>
      ))}
      {TAB.map((row, r) => {
        const st = rowAt(r);
        if (f < st) return null;
        return (
          <div key={r} style={{ opacity: ease(f, st, 10) }}>
            <div style={{ position: 'absolute', left: 60, top: TY(r) + 12, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.muted }}>{r + 1}</div>
            {row.map((v, c) => v === null ? null : (
              <div key={c} style={{ position: 'absolute', left: TX[c] - 115, top: TY(r), width: 230, height: 76, background: C.card, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.07)' }}>{v}</div>
            ))}
          </div>
        );
      })}
      {f >= label7 && <div style={{ position: 'absolute', left: 60, top: TY(6) + 12, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.muted, opacity: ease(f, label7, 10) }}>7</div>}
      {cell7.map((c, i) => f >= c.at && (
        <div key={i} style={{ position: 'absolute', left: TX[c.col === undefined ? c.c : c.c] - 115, top: TY(6), width: 230, height: 76, background: C.card, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, border: `5px solid ${c.col ?? VIO}`, boxSizing: 'border-box', color: c.col ?? VIO, opacity: ease(f, c.at, 10) }}>{c.v}</div>
      ))}
      {ring.map(([r, c, col, st], i) => f >= st && <div key={i} style={{ position: 'absolute', left: TX[c] - 125, top: TY(r) - 8, width: 250, height: 92, borderRadius: 22, border: `7px solid ${col}`, boxSizing: 'border-box', opacity: ease(f, st, 10) }} />)}
      {extra}
    </div>
  );
};

const arrowLine = (f: number, x1: number, y1: number, x2: number, y2: number, st: number, col: string) => {
  const e = ease(f, st, 14);
  if (e <= 0) return null;
  const dx = x2 - x1; const dy = y2 - y1; const L = Math.hypot(dx, dy); const ux = dx / L; const uy = dy / L;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x1 + dx * e} y2={y1 + dy * e} stroke={col} strokeWidth={9} strokeLinecap="round" />
      {e > 0.95 && <polygon points={`${x2},${y2} ${x2 - ux * 30 - uy * 16},${y2 - uy * 30 + ux * 16} ${x2 - ux * 30 + uy * 16},${y2 - uy * 30 - ux * 16}`} fill={col} />}
    </g>
  );
};

const Sol2Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowAt = (r: number) => [at(scene, 0, 0.15), at(scene, 0, 0.55), at(scene, 1, 0.1), at(scene, 1, 0.55), at(scene, 2, 0.1), at(scene, 3, 0.1)][r] ?? 1e9;
  const l4 = at(scene, 4, 0.1);
  const l5 = at(scene, 5, 0.05);
  return (
    <>
      <TableBase rowAt={rowAt} label7={l4} cell7={[{ c: 2, v: f >= l5 ? '1624' : '?', at: l4 + 20 }]} />
      <Stage>
        {arrowLine(f, TX[1] + 40, TY(5) + 78, TX[2] - 40, TY(6) - 2, l4 + 8, GOLD)}
        {arrowLine(f, TX[2], TY(5) + 80, TX[2], TY(6) - 4, l4 + 16, GREEN)}
      </Stage>
      <Tx x={1450} y={TY(6) - 10} start={l4 + 30} tex={'274 + 6 \\times 225'} size={52} />
      <Tx x={1450} y={TY(3)} start={l5} tex={'= 1624'} size={72} color={GREEN} />
      <Words x={1450} y={TY(4) + 20} start={l5 + 8} size={40} w={430} color={GREEN} weight={900}>✓ same as Solution 1</Words>
    </>
  );
};

const MiniRows: React.FC<{ start: number; end?: number; hi?: boolean }> = ({ start, end, hi }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  const P = { bw: 60, gap: 14, unit: 24, hmin: 36, label: 40 };
  const G = hi ? OK : C.muted;
  return (
    <div style={{ opacity: o }}>
      <Stage>
        <Row order={HOOK_L} x0={150} base={560} {...P} fx={still(HOOK_L)} />
        <Row order={HOOK_R} x0={1090} base={560} {...P} fx={still(HOOK_R)} />
      </Stage>
      <Words x={130} y={170} start={start} size={56} w={600} weight={900}>2 records</Words>
      <Words x={1070} y={170} start={start} size={56} w={600} weight={900}>3 records</Words>
      <div style={{ position: 'absolute', left: 130, top: 610, width: 600, textAlign: 'center', fontSize: 104, fontWeight: 900, color: OK }}>1764</div>
      <div style={{ position: 'absolute', left: 1070, top: 610, width: 600, textAlign: 'center', fontSize: 104, fontWeight: 900, color: G }}>1624</div>
      <div style={{ position: 'absolute', left: 830, top: 560, width: 160, textAlign: 'center', fontSize: 150, fontWeight: 900, color: OK }}>&gt;</div>
      <div style={{ position: 'absolute', left: 100, top: 100, width: 700, height: 130, display: 'none' }} />
    </div>
  );
};

const Sol2Payoff: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0.1);
  const l1 = at(scene, 1, 0.05);
  const cmp = at(scene, 1, 0.55);
  const l2 = at(scene, 2, 0.02);
  return (
    <>
      <TableBase rowAt={() => 0} hide={cmp} label7={0} cell7={[
        { c: 2, v: '1624', at: 0, col: OK },
        { c: 1, v: f >= l1 ? '1764' : '?', at: l0 + 20, col: VIO },
      ]} />
      <Fade start={0} end={cmp}>
        <Stage>
          {arrowLine(f, TX[0] + 40, TY(5) + 78, TX[1] - 40, TY(6) - 2, l0 + 8, GOLD)}
          {arrowLine(f, TX[1], TY(5) + 80, TX[1], TY(6) - 4, l0 + 16, GREEN)}
        </Stage>
        <Tx x={1450} y={TY(6) - 10} start={l0 + 30} tex={'120 + 6 \\times 274'} size={52} />
        <Tx x={1450} y={TY(3)} start={l1} tex={'= 1764'} size={72} color={VIO} />
      </Fade>
      <Fade start={cmp} end={l2}><MiniRows start={cmp} hi /></Fade>
      <Card x={200} y={260} w={1520} h={400} start={l2} border={VIO} />
      <Words x={960} y={300} start={l2 + 6} size={74} w={1440} weight={900} align="center">Big group? Many counts?</Words>
      <Words x={960} y={440} start={at(scene, 2, 0.35)} size={100} w={1440} weight={900} align="center" color={VIO}>→ build a table</Words>
    </>
  );
};

// --- traps ---

const TrapTable: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const hide = at(scene, 4, 0);
  const o = 1 - ease(f, hide, 12);
  const cx = [190, 400, 610, 820];
  const ty = (r: number) => 210 + r * 88;
  const T: (number | null)[][] = [...TAB, [null, 1764, 1624]];
  const four = at(scene, 2, 0.1);
  const A4: (number | null)[] = [null, null, null, 1, 10, 85, 735];
  const dim = (c: number) => (c === 3 ? 1 : 1) * 1;
  void dim;
  return (
    <div style={{ opacity: o }}>
      {[1, 2, 3].map((k, c) => <div key={k} style={{ position: 'absolute', left: cx[c] - 90, top: 132, width: 180, textAlign: 'center', fontSize: 50, fontWeight: 900, color: GOLD }}>{k} <StarI s={46} /></div>)}
      <div style={{ position: 'absolute', left: cx[3] - 90, top: 132, width: 180, textAlign: 'center', fontSize: 50, fontWeight: 900, color: C.muted, opacity: ease(f, four, 10) }}>4 <StarI s={46} color="#b6bcc8" /></div>
      {T.map((row, r) => (
        <div key={r}>
          <div style={{ position: 'absolute', left: 30, top: ty(r) + 10, width: 90, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted }}>{r + 1}</div>
          {row.map((v, c) => v === null ? null : (
            <div key={c} style={{ position: 'absolute', left: cx[c] - 90, top: ty(r), width: 180, height: 74, background: C.card, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900 }}>{v}</div>
          ))}
          {A4[r] !== null && f >= four + 8 + r * 4 && (
            <div style={{ position: 'absolute', left: cx[3] - 90, top: ty(r), width: 180, height: 74, background: '#eceff4', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: C.muted, opacity: ease(f, four + 8 + r * 4, 10) }}>{A4[r]}</div>
          )}
        </div>
      ))}
      {f >= at(scene, 0, 0.3) && f < at(scene, 1, 0) + 10 && <div style={{ position: 'absolute', left: cx[2] - 100, top: ty(5) - 8, width: 200, height: 90, borderRadius: 20, border: `7px solid ${RED}`, boxSizing: 'border-box', opacity: ease(f, at(scene, 0, 0.3), 10) * (1 - ease(f, at(scene, 1, 0), 8)) }} />}
      {f >= at(scene, 1, 0.3) && f < at(scene, 2, 0) + 10 && <div style={{ position: 'absolute', left: cx[1] - 100, top: ty(6) - 8, width: 200, height: 90, borderRadius: 20, border: `7px solid ${RED}`, boxSizing: 'border-box', opacity: ease(f, at(scene, 1, 0.3), 10) * (1 - ease(f, at(scene, 2, 0), 8)) }} />}
      {f >= four + 40 && <div style={{ position: 'absolute', left: cx[3] - 100, top: ty(6) - 8, width: 200, height: 90, borderRadius: 20, border: `7px solid ${RED}`, boxSizing: 'border-box', opacity: ease(f, four + 40, 10) * (1 - ease(f, at(scene, 3, 0), 8)) }} />}
    </div>
  );
};

const TrapCard: React.FC<{ start: number; end?: number; letter: string; children: React.ReactNode; label: string }> = ({ start, end, letter, children, label }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 980, top: 150, width: 880, height: 600, background: C.card, border: `6px solid ${RED}`, borderRadius: 30, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, boxShadow: '0 8px 30px rgba(239,67,67,0.12)' }}>
      <div style={{ position: 'absolute', left: 30, top: 24, width: 96, height: 96, borderRadius: '50%', background: RED, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 140, right: 20, top: 150, textAlign: 'center', color: RED }}>{children}</div>
      <div style={{ position: 'absolute', left: 20, right: 20, bottom: 36, textAlign: 'center', fontSize: 58, fontWeight: 900, color: RED }}>{label}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0.05);
  const l4 = at(scene, 4, 0.05);
  return (
    <>
      <TrapTable scene={scene} />
      <TrapCard start={L(0)} end={at(scene, 1, 0)} letter="B" label="6 people, not 7"><Tex tex={'\\dfrac{225}{720} = \\dfrac{5}{16}'} size={84} color={RED} /></TrapCard>
      <TrapCard start={L(1)} end={at(scene, 2, 0)} letter="D" label="2 records, not 3"><Tex tex={'\\dfrac{1764}{5040} = \\dfrac{7}{20}'} size={84} color={RED} /></TrapCard>
      <TrapCard start={L(2)} end={at(scene, 3, 0)} letter="A" label="4 records, not 3">
        <Tex tex={'\\dfrac{735}{5040} = \\dfrac{7}{48}'} size={80} color={RED} />
        <div style={{ marginTop: 18, opacity: ease(f, at(scene, 2, 0.55), 12) }}><Tex tex={'225 + 6 \\times 85 = 735'} size={56} color={RED} /></div>
      </TrapCard>
      <TrapCard start={L(3)} end={l4 - 6} letter="E" label="not a probability">
        <div><Tex tex={'\\dfrac{3}{7}'} size={84} color={RED} /></div>
        <div style={{ position: 'relative', display: 'inline-block', marginTop: 24, fontSize: 52, fontWeight: 900 }}>
          = 3 records ÷ 7 people
          <div style={{ position: 'absolute', left: -10, right: -10, top: '52%', height: 9, borderRadius: 5, background: RED, transform: `scaleX(${ease(f, at(scene, 3, 0.55), 12)})`, transformOrigin: 'left' }} />
        </div>
      </TrapCard>
      <Card x={380} y={180} w={1160} h={480} start={l4} border={VIO} />
      <Words x={960} y={205} start={l4 + 4} size={60} w={1160} weight={900} align="center" color={VIO}>Before you pick, check</Words>
      <div style={{ position: 'absolute', left: 470, top: 340, opacity: ease(f, at(scene, 4, 0.35), 12), fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 24 }}>
        <Chk /> how many <StarI s={64} />?
      </div>
      <div style={{ position: 'absolute', left: 470, top: 480, opacity: ease(f, at(scene, 4, 0.65), 12), fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 24 }}>
        <Chk /> how many people?
      </div>
    </>
  );
};

const Chk: React.FC = () => (
  <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={GREEN} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

// --- variant ---

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w0 = at(scene, 0, 0.4);
  const w1 = at(scene, 1, 0.1);
  const P = { x0: 130, base: 750, bw: 96, gap: 28, unit: 38, hmin: 50, label: 52 };
  void f;
  return (
    <>
      <Card x={80} y={120} w={1760} h={230} start={2} />
      <Words x={120} y={140} start={at(scene, 0, 0.1)} size={50} w={1680} weight={700}>Six people of different heights walk in, one at a time, in random order.</Words>
      <div style={{ position: 'absolute', left: 120, top: 230, fontSize: 52, fontWeight: 800, width: 1680, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        What is the probability that <Mark on={at(scene, 1, 0.5)}>exactly 2</Mark> of the 6 are records?
      </div>
      <Stage>
        <Row order={VAR} {...P} spots={w0} fx={walk(VAR, w0, w1)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1190, top: 480, opacity: ease(f, at(scene, 1, 0.6), 12), background: VIO, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 62, fontWeight: 900, whiteSpace: 'nowrap' }}>exactly 2 <StarI s={58} color="#fff" /> ?</div>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const prods = [120, 60, 40, 30, 24];
  const l0 = (k: number) => at(scene, 0, 0.25 + 0.14 * k);
  const l1 = (k: number) => at(scene, 1, 0.1 + 0.13 * k);
  const win = (k: number) => f >= l0(k) && f < l0(k + 1);
  return (
    <>
      <SpotHeader start={0} n={6} y={190} />
      <Stage><BigStar cx={SP(0)} cy={150} start={at(scene, 0, 0.05)} r={34} /></Stage>
      <SideLabel y={290} start={at(scene, 0, 0.02)} color={RED}>miss</SideLabel>
      {range(6).map((k) => (
        <CBox key={k} k={k} y={270} text={k === 0 ? '—' : String(k)} color={k === 0 ? C.line : SLATE} start={at(scene, 0, 0.02)} h={90}
          strike={k >= 1 && win(k - 1) ? l0(k - 1) : undefined} />
      ))}
      {range(5).map((k) => (
        <Words key={k} x={SP(k + 1)} y={395} start={l1(k)} size={56} w={150} color={GREEN} weight={900} align="center">{String(prods[k])}</Words>
      ))}
      <SideLabel y={400} start={at(scene, 1, 0.05)} color={GREEN}>the rest</SideLabel>
      <Tx x={500} y={480} start={at(scene, 1, 0.8)} tex={'120 + 60 + 40 + 30 + 24 = 274'} size={60} />
      <Tx x={500} y={595} start={at(scene, 2, 0.2)} tex={'\\dfrac{274}{720} = \\dfrac{137}{360}'} size={62} color={OK} />
      <Chime start={at(scene, 2, 0.92)} />
      {f >= at(scene, 2, 0.92) - 4 && (
        <div style={{ position: 'absolute', left: 1200, top: 600, width: 380, height: 150, background: OK, color: '#fff', borderRadius: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, at(scene, 2, 0.92) - 4)})`, fontSize: 52, fontWeight: 900 }}><Tex tex={'\\dfrac{137}{360}'} size={56} color="#fff" /></div>
      )}
      <Words x={60} y={784} start={at(scene, 3, 0.1)} size={46} w={300} color={C.muted}>6 people</Words>
      {[120, 274, 225].map((v, c) => (
        <div key={c} style={{ ...fadeUp(f, at(scene, 3, 0.15 + 0.1 * c), 10), position: 'absolute', left: 380 + c * 270, top: 768, width: 240, height: 76, background: c === 1 ? 'rgba(33,196,93,0.18)' : C.card, border: c === 1 ? `6px solid ${OK}` : '6px solid transparent', boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: c === 1 ? OK : C.ink, boxShadow: c === 1 ? '0 0 30px rgba(33,196,93,0.5)' : undefined }}>{v}</div>
      ))}
    </>
  );
};

// --- recap ---

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const so = at(scene, 2, 0.1);
  return (
    <>
      <Card x={160} y={150} w={1600} h={330} start={4} border={VIO} />
      <Words x={200} y={175} start={at(scene, 0, 0.1)} size={60} w={1520} weight={900}>Take out the shortest person</Words>
      <Words x={200} y={265} start={at(scene, 0, 0.35)} size={58} w={1520} color={VIO} weight={900}>→ a smaller case</Words>
      <div style={{ position: 'absolute', left: 200, top: 360, fontSize: 58, fontWeight: 900, color: GREEN, ...fadeUp(f, at(scene, 0, 0.65)) }}>Does it add a <StarI s={58} />?</div>
      <Card x={160} y={540} w={1600} h={230} start={at(scene, 1, 0.02)} border={GREEN} />
      <Words x={200} y={565} start={at(scene, 1, 0.1)} size={58} w={1520} weight={900}>Or rank on arrival</Words>
      <Tx x={200} y={655} start={at(scene, 1, 0.45)} tex={'1 \\times 2 \\times \\dots \\times 7'} size={64} color={GREEN} />
      <SignOff start={so} text="You've got this!" />
    </>
  );
};

const PQ = <>Seven people walk in, in random order. P(<span style={{ color: VIO }}>exactly 3 records</span>) = ?</>;
const PQ2 = <>Six people walk in, one at a time, in random order. P(<span style={{ color: VIO }}>exactly 2 records</span>) = ?</>;

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(PQ, true),
  'sol1-ranks': Sol1Ranks,
  'sol1-stars': Sol1Stars,
  'sol1-example': Sol1Example,
  'sol1-sum': Sol1Sum,
  'sol2-shortest': Sol2Shortest,
  'sol2-rule': Sol2Rule,
  'sol2-table': Sol2Table,
  'sol2-payoff': Sol2Payoff,
  traps: Traps,
  variant: Variant,
  try2: makePause(PQ2, false),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: one row, two stars and a "?" star. No answer.
export const Thumb: React.FC = () => {
  const O = HOOK_L;
  const bw = 66, gap = 14, pitch = bw + gap, x0 = 20, base = 590, unit = 52, hmin = 50;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Who Gets', <span style={{ color: VIO }}>a Star?</span>]}>
      <svg viewBox="0 0 600 640" style={{ width: '100%', height: 640 }}>
        <line x1={x0 - 10} x2={x0 + 7 * pitch} y1={base + 3} y2={base + 3} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
        {O.map((h, i) => {
          const hh = hmin + unit * h;
          const x = x0 + i * pitch;
          const y = base - hh;
          const rec = isRec(O, i);
          return (
            <g key={i}>
              <rect x={x} y={y} width={bw} height={hh} rx={18} fill={rec ? GREEN : SLATE} />
              <text x={x + bw / 2} y={y + hh - 30} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={44} fill={rec ? '#fff' : INK}>{h}</text>
              {rec && <polygon points={starPts(x + bw / 2, y - 34, 34)} fill={GOLD} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />}
              {i === 2 && (
                <g>
                  <polygon points={starPts(x + bw / 2, y - 62, 62)} fill={VIO} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
                  <text x={x + bw / 2} y={y - 58} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill="#fff">?</text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
