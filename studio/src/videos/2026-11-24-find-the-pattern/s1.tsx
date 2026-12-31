import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { Laps, layout, Parts, Place, Reason, StepPill, Tex, Tile, divParts, markerPos, Marker, Wheel, spotAt, type Spot } from './kit';
import { AMB, BLU, Chime, GRN, Say, TICK, Tag, VIO, F, lineEnd, sq, wf, win } from './parts';
import { Audio, Sequence } from 'remotion';

const Tick: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={20} layout="none">
    <Audio src={TICK} volume={0.35} />
  </Sequence>
);

// ---------------------------------------------------------------- intro
const INTRO = ['1', '3', '4', '7', '11', '18', '29', '47'];
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = sq(scene, 0, 'one three four seven eleven', 'before');
  const times = [2, 8, T[2], T[3], T[4], T[4] + 10, T[4] + 18, T[4] + 26];
  const lay = layout(INTRO, 200, 40, 64);
  const t1 = wf(scene, 1, 'sixtieth');
  const t2 = scene.lines[2].from;
  const t3 = scene.lines[3].from;
  const stripO = 1 - ease(f, t1 + 4, 14);
  const drift = -f * 0.45;
  const big = ease(f, t1 + 8, 36);
  const bigO = F(f, t1 + 6, 8) * (1 - ease(f, t2, 10));
  const qO = ease(f, wf(scene, 0, 'how many'), 10) * (1 - ease(f, t2, 10));
  return (
    <>
      <Say x={960} y={165} w={1500} align="center" start={wf(scene, 0, 'sum')} out={t2} size={54} color={VIO} weight={900}>each number = the sum of the two before</Say>
      {/* the racing strip */}
      <Stage>
        {INTRO.map((_, i) => {
          if (i < 2) return null;
          const a = lay[i - 2].cx + drift, b = lay[i - 1].cx + drift, c = lay[i].cx + drift;
          const o = ease(f, times[i], 10) * stripO;
          return o <= 0 ? null : (
            <g key={i} opacity={o} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 12">
              <path d={`M ${a} 380 Q ${(a + c) / 2} 300 ${c} 380`} />
              <path d={`M ${b} 380 Q ${(b + c) / 2} 320 ${c} 380`} />
            </g>
          );
        })}
      </Stage>
      {INTRO.map((t, i) => (
        <div key={i}>
          <Tile cx={lay[i].cx + drift} cy={450} w={lay[i].w} t={t} fs={64} h={110} fill={i > 1 ? '#fff' : '#fff'} ring={i < 2 ? VIO : C.line} o={ease(f, times[i], 10) * stripO} scale={0.8 + 0.2 * Math.min(1, pop(f, times[i]))} />
          <Place cx={lay[i].cx + drift} y={512} t={String(i + 1)} o={ease(f, times[i], 10) * stripO} />
        </div>
      ))}
      {/* the 60th number */}
      <Tile cx={960} cy={450} w={140 + 960 * big} h={120} fs={76} t="3,461,452,808,002" ring={AMB} o={bigO} />
      <Place cx={960} y={522} t="60" o={bigO * big} />
      <Tag x={1480} y={535} start={wf(scene, 1, 'thirteen')} out={t2} color={AMB} size={52}>13 digits</Tag>
      {/* the question */}
      <div style={{ position: 'absolute', left: 190, top: 650, width: 1540, boxSizing: 'border-box', opacity: qO, transform: `translateY(${(1 - qO) * 20}px)`, background: C.card, borderRadius: 26, padding: '20px 40px', fontSize: 58, fontWeight: 800, textAlign: 'center', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
        How many of the first 60 are multiples of 3?
      </div>
      {/* Hi, I'm Vantee. */}
      <Say x={960} y={190} w={1200} align="center" start={t2} out={t3} size={110} color={C.ink} weight={900}>Hi!</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, display: 'flex', justifyContent: 'center', opacity: ease(f, t2 + 2, 12) * (1 - ease(f, t3, 10)), transform: `scale(${pop(f, t2 + 2)})` }}>
        <BrandMark size={150} />
      </div>
      {/* title card */}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 250, textAlign: 'center', opacity: F(f, t3, 14), transform: `translateY(${(1 - F(f, t3, 14)) * 30}px)` }}>
        <div style={{ fontSize: 180, fontWeight: 900, color: VIO, lineHeight: 1.1 }}>Find the Pattern</div>
        <div style={{ fontSize: 84, fontWeight: 800, color: C.ink, marginTop: 30 }}>
          <span style={{ color: GRN }}>spot the repeat</span> → <span style={{ color: AMB }}>jump</span>
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- signals
export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = [wf(scene, 0, 'signal one'), wf(scene, 1, 'signal two'), wf(scene, 2, 'signal three')];
  const m1 = [wf(scene, 0, 'hundredth'), wf(scene, 0, 'first one hundred')];
  const SIG = [
    <>…What is the <Mark on={m1[0]}>100th number</Mark>? …in the <Mark on={m1[1]}>first 100 seconds</Mark>…</>,
    <>…on, on, off, <Mark on={wf(scene, 1, 'starts over')}>and then the pattern repeats</Mark>…</>,
    <>…<Mark on={wf(scene, 2, 'builds')}>each new number is</Mark> the sum of its digits' squares…</>,
  ];
  const tags = ['a huge position', 'something repeats', '5 → 25 → 29 → 85 …'];
  const tagT = [wf(scene, 0, 'seconds'), wf(scene, 1, 'starts'), wf(scene, 2, 'write')];
  return (
    <>
      {SIG.map((s, i) => {
        const y = 150 + i * 228;
        const p = ease(f, st[i], 14);
        return (
          <div key={i} style={{ position: 'absolute', left: 120, top: y, width: 1680, height: 208, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
            <div style={{ position: 'absolute', left: 30, top: 55, width: 100, height: 100, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ position: 'absolute', left: 170, top: 22, fontSize: 54, fontWeight: 600, whiteSpace: 'nowrap' }}>{s}</div>
            <div style={{ position: 'absolute', left: 170, top: 118, opacity: ease(f, tagT[i], 10), transform: `translateY(${(1 - ease(f, tagT[i], 10)) * 10}px)` }}>
              <div style={{ background: i === 2 ? GRN : '#fff', color: i === 2 ? '#fff' : VIO, border: `4px solid ${i === 2 ? GRN : VIO}`, borderRadius: 999, padding: '0 26px', fontSize: 48, fontWeight: 900 }}>{tags[i]}</div>
            </div>
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- steps
const STEP_ROWS = ['Write out the first few', 'Find the repeat: where it starts, how long', 'Say WHY it repeats', 'Divide: the remainder is your spot'];
export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = [wf(scene, 0, 'step one'), wf(scene, 0, 'step two'), wf(scene, 1, 'step three'), wf(scene, 1, 'step four')];
  return (
    <div style={{ position: 'absolute', left: 160, top: 150, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 40, padding: '28px 50px', boxShadow: '0 8px 28px rgba(30,40,80,0.1)' }}>
      {STEP_ROWS.map((s, i) => {
        const glow = win(f, st[i], st[i + 1] ?? undefined, 10);
        return (
          <div key={i} style={{ ...fadeUp(f, st[i], 12), display: 'flex', alignItems: 'center', gap: 32, height: 154, boxSizing: 'border-box', padding: '0 20px', borderRadius: 30, background: glow > 0.01 ? `rgba(12,194,129,${0.14 * glow})` : undefined }}>
            <div style={{ flex: 'none', width: 100, height: 100, borderRadius: '50%', background: i === 2 ? VIO : GRN, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.15 }}>{s}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- demo
const DAYS = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
export const WK = { cx: 1260, cy: 616, R: 180, sr: 58 };
export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const tl = [wf(S, 0, 'saturday'), wf(S, 1, 'sunday'), wf(S, 1, 'monday')];
  const so = wf(S, 1, 'so on');
  const rest = [so + 4, so + 12, so + 20, so + 28]; // Tue Wed Thu Fri
  const tileT = [tl[0] + 2, tl[1], tl[2], ...rest, wf(S, 2, 'saturday')];
  const pitch = 205;
  const X = (k: number) => 190 + k * pitch;
  const SY = 480;
  const same = ease(f, wf(S, 2, 'again'), 10);
  const tFold = lineEnd(S, 2) - 6;
  const p = ease(f, tFold, 28);
  const sp: [number, number, number] = [wf(S, 4, 'fourteen', 1), wf(S, 4, 'saturday'), 14];
  const hops = [wf(S, 5, 'sunday'), wf(S, 5, 'monday')];
  const pos = markerPos(f, 7, 0, sp, hops);
  const tAns = wf(S, 5, 'monday', 1);
  const spots: Spot[] = DAYS.map((t, i) => ({
    t,
    fill: i === 0 ? GRN : i === 2 ? (f >= tAns ? C.green : f >= hops[1] ? AMB : undefined) : i === 1 && f >= hops[0] ? AMB : undefined,
    ink: i === 0 || (i === 2 && f >= hops[1]) || (i === 1 && f >= hops[0]) ? '#fff' : undefined,
  }));
  const qa = ease(f, wf(S, 0, 'today'), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 150, width: 1620, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '16px 40px', fontSize: 54, fontWeight: 800, textAlign: 'center', opacity: qa, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
        Today is Saturday. What day is it 100 days from now?
      </div>
      <StepPill step={1} start={wf(S, 1, 'write')} end={wf(S, 2, 'seven')} />
      <StepPill step={2} start={wf(S, 2, 'seven')} end={wf(S, 3, 'why')} />
      <StepPill step={3} start={wf(S, 3, 'why')} end={wf(S, 4, 'divided')} />
      <StepPill step={4} start={wf(S, 4, 'divided')} />
      <Reason start={wf(S, 3, 'every week')}>a week is always 7 days</Reason>
      {/* the day tiles fold into the wheel */}
      {DAYS.concat(['Sat']).map((d, k) => {
        const to = spotAt(WK.cx, WK.cy, WK.R, 7, k % 7);
        const o = ease(f, tileT[k], 10) * (1 - ease(f, tFold + 16, 10));
        const green = (k === 0 || k === 7) && same > 0.5;
        return (
          <div key={k}>
            <Tile cx={X(k) + (to[0] - X(k)) * p} cy={SY + (to[1] - SY) * p} w={180 - 64 * p} t={d} fs={58} fill={green ? GRN : '#fff'} ink={green ? '#fff' : C.ink} ring={green ? '#089a66' : C.line} o={o} scale={0.8 + 0.2 * Math.min(1, pop(f, tileT[k]))} />
            <Place cx={X(k)} y={SY + 66} t={k === 0 ? 'today' : `+${k}`} o={o * (1 - p)} />
          </div>
        );
      })}
      {/* bracket: 7 long */}
      <Stage>
        <g opacity={ease(f, wf(S, 2, 'seven', 1), 10) * (1 - p)} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round">
          <path d={`M ${X(1) - 80} 425 V 405 H ${X(7) + 80} V 425`} />
        </g>
        <Wheel {...WK} spots={spots} fs={50} o={ease(f, tFold + 8, 18)} />
        <Marker {...WK} n={7} pos={pos} o={ease(f, tFold + 20, 8)} />
      </Stage>
      <Say x={X(4)} y={322} w={400} align="center" start={wf(S, 2, 'seven', 1)} out={tFold} size={56} color={GRN} weight={900}>7 long</Say>
      {/* the jump */}
      <Parts x={90} y={400} size={84} parts={divParts(100, 7, 14, 2, { say: wf(S, 4, 'divided'), q: wf(S, 4, 'fourteen'), r: wf(S, 4, 'remainder', 0, 0, 6) })} />
      <Laps x={90} y={515} n={Math.min(14, Math.floor(14 * ease(f, sp[0], sp[1] - sp[0]) + 1e-6))} start={sp[0]} />
      {hops.map((h, i) => (
        <div key={i}>
          <Tick at={h} />
          <div style={{ position: 'absolute', left: 90 + i * 260, top: 624, opacity: ease(f, h, 8), transform: `scale(${0.8 + 0.2 * Math.min(1, pop(f, h))})`, background: '#fff', border: `5px solid ${AMB}`, borderRadius: 999, padding: '0 28px', fontSize: 56, fontWeight: 900, color: AMB }}>+1 {DAYS[i + 1]}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 90, top: 724, opacity: ease(f, tAns, 8), transform: `scale(${Math.min(1, pop(f, tAns))})`, transformOrigin: '0 50%', background: C.green, color: '#fff', borderRadius: 999, padding: '0 50px', fontSize: 84, fontWeight: 900, boxShadow: '0 8px 20px rgba(33,196,93,0.35)' }}>Monday</div>
      <Chime at={tAns} />
    </>
  );
};

// ---------------------------------------------------------------- safe
export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = scene;
  const P = 230;
  const X = (k: number) => 190 + k * P;
  const Y = 470;
  const L = ['a', 'b', 'c', 'd', 'b', 'c', 'd', 'b'];
  const t0 = wf(S, 1, 'each number');
  const tn = [t0, t0 + 14, t0 + 28, t0 + 42, wf(S, 1, 'comes back')];
  const ghost = [wf(S, 1, 'everything'), wf(S, 1, 'everything') + 14, wf(S, 1, 'everything') + 28];
  const glow = ease(f, tn[4], 10);
  const nodes = L.map((t, k) => ({ t, k, st: k < 5 ? tn[k] : ghost[k - 5], g: k >= 5 }));
  return (
    <>
      <Say x={960} y={170} w={1700} align="center" start={wf(S, 0, 'trust')} size={62} color={VIO} weight={900}>A pattern is safe when you know WHY</Say>
      <Stage>
        {nodes.map((n) => {
          if (n.k === 0) return null;
          const o = ease(f, n.st, 10);
          return o <= 0 ? null : (
            <g key={n.k} opacity={n.g ? o * 0.45 : o} stroke={n.g ? C.muted : VIO} strokeWidth={8} strokeLinecap="round" fill="none" strokeDasharray={n.g ? '4 14' : undefined}>
              <line x1={X(n.k - 1) + 66} y1={Y} x2={X(n.k) - 78} y2={Y} />
              <path d={`M ${X(n.k) - 96} ${Y - 22} L ${X(n.k) - 72} ${Y} L ${X(n.k) - 96} ${Y + 22}`} />
            </g>
          );
        })}
        {nodes.map((n) => {
          const o = ease(f, n.st, 10);
          const isB2 = n.k === 4;
          return o <= 0 ? null : (
            <g key={n.k} opacity={n.g ? o * 0.45 : o}>
              {isB2 && glow > 0 && <circle cx={X(n.k)} cy={Y} r={66 + 14 * glow} fill="none" stroke={GRN} strokeWidth={12} opacity={0.5} />}
              <circle cx={X(n.k)} cy={Y} r={58} fill={isB2 && glow > 0.5 ? GRN : '#fff'} stroke={isB2 && glow > 0.5 ? '#089a66' : n.g ? C.muted : VIO} strokeWidth={7} />
              <text x={X(n.k)} y={Y + 3} textAnchor="middle" dominantBaseline="central" fontWeight={900} fontSize={64} fontFamily="Nunito, sans-serif" fill={isB2 && glow > 0.5 ? '#fff' : C.ink}>{n.t}</text>
            </g>
          );
        })}
      </Stage>
      <Say x={960} y={600} w={1700} align="center" start={t0} size={54} color={C.ink}>each one comes only from the one before</Say>
      <Say x={960} y={690} w={1700} align="center" start={tn[4]} size={56} color={GRN} weight={900}>it came back, so everything after repeats too</Say>
    </>
  );
};

void [Tex, AMB, BLU];
