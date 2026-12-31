import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, pop } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { AMB, GRN, GRN_D, OK, PUR, RED, SlotChip, Stamp, StepDots, StepsCard, Tex, WALL, WallLine, slotX } from './kit';
import { Eq, EqSplit, F, Mk, Say, Tag, Thunk, lineEnd, wf, win, wobble, Chime } from './parts';

// ---------------------------------------------------------------- shared: the seven slots (intro, ex3)
export const SlotLabels: React.FC<{ y: number; o?: number; start?: number }> = ({ y, o = 1, start = 0 }) => {
  const f = useCurrentFrame();
  const items: [number, string, string][] = [[1, 'mean 10', PUR], [3, 'median 9', GRN_D], [5, '12 most often', AMB]];
  return (
    <>
      {items.map(([i, t, c], k) => {
        const p = ease(f, start + k * 6, 10) * o;
        if (p <= 0) return null;
        return (
          <div key={t} style={{ position: 'absolute', left: slotX(i) + 60, top: y, transform: `translateX(-50%) translateY(${(1 - p) * 14}px)`, opacity: p, background: '#fff', border: `5px solid ${c}`, color: c, borderRadius: 999, padding: '0 26px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</div>
        );
      })}
    </>
  );
};

/** the seven slots with the median slot (4th) showing 9 and a purple "?" in the first */
export const SevenSlots: React.FC<{ y: number; o?: number; qStart?: number; size?: number }> = ({ y, o = 1, qStart = 0, size = 120 }) => {
  const step = size === 120 ? 200 : size * 1.67;
  return (
    <>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const x = slotX(i, 7, step, size);
        if (i === 0) return <SlotChip key={i} x={x} y={y} size={size} v="?" color={PUR} o={o} start={qStart} dy={0} font={size * 0.7} ring={PUR} />;
        if (i === 3) return <SlotChip key={i} x={x} y={y} size={size} v="9" color={GRN} o={o} start={qStart} />;
        return <SlotChip key={i} x={x} y={y} size={size} o={o} />;
      })}
    </>
  );
};

// ---------------------------------------------------------------- intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t1 = L(1, 0.04);
  const flick = f >= t1 && f < t1 + 30;
  const k = Math.floor((f - t1) / 3);
  const hideQ = f >= t1; // the purple ? goes while lists flicker, comes back blank
  const slotsO = 1 - ease(f, L(2, 0), 8);
  const rnd = mulberry32(11 + k);
  const sx = (i: number) => slotX(i);
  const pulse = 1 + 0.08 * Math.sin(f / 5);
  const titleO = F(f, L(3, 0.0), 14);
  const bar = ease(f, L(3, 0.25), 22);
  const bx = 850 + 360 * bar + wobble(f, L(3, 0.25) + 22, 6);
  return (
    <>
      <Say x={960} y={168} w={1400} align="center" start={0} out={L(2, 0)} size={56} color={C.ink} weight={900}>Seven numbers, in order</Say>
      {slotsO > 0 &&
        [0, 1, 2, 3, 4, 5, 6].map((i) => {
          if (i === 0 && !hideQ) {
            return (
              <div key={i} style={{ position: 'absolute', left: sx(0), top: 360, opacity: slotsO, transform: `scale(${pulse})`, transformOrigin: '60px 60px' }}>
                <SlotChip x={0} y={0} v="?" color={PUR} font={84} ring={PUR} />
              </div>
            );
          }
          if (i === 3) return <SlotChip key={i} x={sx(3)} y={360} v="9" color={GRN} start={wf(scene, 0, 'median nine', 1)} o={slotsO} />;
          if (flick) {
            const v = i === 0 ? 1 + Math.floor(rnd() * 6) * 2 + (rnd() > 0.5 ? 0 : 0) : 1 + Math.floor(rnd() * 14);
            return <SlotChip key={i} x={sx(i)} y={360} v={v === 8 && i === 0 ? 7 : v} start={-100} o={slotsO} />;
          }
          return <SlotChip key={i} x={sx(i)} y={360} o={slotsO} />;
        })}
      <SlotLabels y={520} o={slotsO} start={wf(scene, 0, 'mean')} />
      {/* Hi, I'm Vantee. */}
      <Say x={960} y={190} w={1200} align="center" start={L(2, 0)} out={L(3, 0)} size={110} color={C.ink} weight={900}>Hi!</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, display: 'flex', justifyContent: 'center', opacity: ease(f, L(2, 0.05), 12) * (1 - ease(f, L(3, 0), 10)), transform: `scale(${pop(f, L(2, 0.05))})` }}>
        <BrandMark size={150} />
      </div>
      {/* title card */}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 160, textAlign: 'center', opacity: titleO, transform: `translateY(${(1 - titleO) * 30}px)` }}>
        <div style={{ fontSize: 170, fontWeight: 900, color: PUR, lineHeight: 1.1 }}>Push to the Extreme</div>
        <div style={{ fontSize: 76, fontWeight: 800, color: C.ink, marginTop: 24 }}>
          <span style={{ color: GRN_D }}>push</span> → <span style={{ color: AMB }}>what’s left</span> → <span style={{ color: OK }}>check</span>
        </div>
      </div>
      {titleO > 0 && (
        <Stage>
          <g opacity={titleO}>
            <rect x={bx - 520} y={640} width={520} height={72} rx={20} fill={GRN} />
            <WallLine x1={1210} y1={590} x2={1210} y2={770} />
          </g>
        </Stage>
      )}
      <Thunk at={L(3, 0.25) + 22} />
    </>
  );
};

// ---------------------------------------------------------------- signals
const SIG = [
  { pre: 'What is the ', mark: 'least possible', post: ' score?', key: 'least possible', tag: 'a record' },
  { pre: '…each score is ', mark: 'at most', post: ' 100…', key: 'at most', tag: '' },
  { pre: '…the ', mark: 'mean is 90', post: '…', key: 'mean', tag: '' },
];
export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {SIG.map((s, i) => {
        const y = 120 + i * 210;
        const st = at(scene, i, 0);
        const p = ease(f, st, 14);
        const mk = wf(scene, i, s.key);
        return (
          <div key={i} style={{ position: 'absolute', left: 260, top: y, width: 1400, height: 170, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
            <div style={{ position: 'absolute', left: 26, top: 35, width: 100, height: 100, borderRadius: '50%', background: PUR, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ position: 'absolute', left: 160, top: 44, fontSize: 56, fontWeight: 600, whiteSpace: 'nowrap' }}>
              {s.pre}
              <Mark on={mk}>{s.mark}</Mark>
              {s.post}
            </div>
            {i === 0 && (
              <div style={{ position: 'absolute', right: 30, top: 48, opacity: ease(f, mk + 20, 10), background: '#fff', color: PUR, border: `5px solid ${PUR}`, borderRadius: 999, padding: '0 22px', fontSize: 48, fontWeight: 900 }}>a record</div>
            )}
            {i === 1 && (
              <svg width={220} height={150} viewBox="0 0 220 150" style={{ position: 'absolute', right: 40, top: 10, opacity: ease(f, mk + 20, 10) }}>
                <line x1={170} y1={10} x2={170} y2={140} stroke={WALL} strokeWidth={8} strokeDasharray="18 12" strokeLinecap="round" />
                <rect x={20} y={55} width={140} height={40} rx={12} fill={GRN} />
              </svg>
            )}
            {i === 2 && (
              <svg width={220} height={150} viewBox="0 0 220 150" style={{ position: 'absolute', right: 40, top: 10, opacity: ease(f, mk + 20, 10) }}>
                <rect x={20} y={20} width={44} height={110} rx={10} fill={GRN} />
                <rect x={88} y={70} width={44} height={60} rx={10} fill={PUR} />
                <rect x={156} y={40} width={44} height={90} rx={10} fill={GRN} />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- steps
export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [wf(scene, 0, 'name your target'), wf(scene, 0, 'push everything'), wf(scene, 1, 'work out'), wf(scene, 1, 'check')];
  return <StepsCard x={330} y={126} w={1260} size={68} starts={starts} o={F(f, 0, 12)} />;
};

// ---------------------------------------------------------------- demo / safe: the push bars
const BX = (i: number) => 330 + i * 160;
const BASE = 760;
const PX = 4; // 1 point = 4 px, so 100 = 400 px
const GREY = '#97a3c4';
const WALL_Y = BASE - 100 * PX;

const Bar: React.FC<{ i: number; v: number; color: string; label?: string; lc?: string; ghost?: number }> = ({ i, v, color, label, lc, ghost }) => (
  <>
    {ghost !== undefined && <rect x={BX(i)} y={BASE - ghost * PX} width={110} height={ghost * PX} rx={14} fill="none" stroke={color} strokeWidth={5} strokeDasharray="14 10" opacity={0.7} />}
    <rect x={BX(i)} y={BASE - v * PX} width={110} height={v * PX} rx={14} fill={color} />
    <text x={BX(i) + 55} y={BASE - v * PX + 42} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={56} fill={lc ?? '#fff'} textAnchor="middle" dominantBaseline="central">{label ?? Math.round(v)}</text>
    <text x={BX(i) + 55} y={BASE + 42} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={52} fill={C.muted} textAnchor="middle" dominantBaseline="central">{i + 1}</text>
  </>
);

export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tBars = wf(scene, 0, 'four tests');
  const tNinety = wf(scene, 0, 'ninety');
  const tWall = wf(scene, 0, 'one hundred');
  const tTarget = wf(scene, 1, 'lowest');
  const tPush = wf(scene, 3, 'push');
  const tSix = wf(scene, 4, 'sixty', 0, 22, 1);
  const tLeft = wf(scene, 4, 'left');
  const push = (i: number) => ease(f, tPush + i * 4, 14);
  const v = (i: number) => (i < 3 ? 90 + 10 * push(i) : 90 - 30 * ease(f, tSix, 14));
  const landed = (i: number) => tPush + i * 4 + 14;
  const green = f >= tPush;
  const four = f >= tTarget;
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 124, width: 1340, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '16px 40px', fontSize: 48, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>
        <span style={{ opacity: ease(f, L(0, 0.25), 12) }}>Four tests average 90, and no score is above 100. </span>
        <span style={{ opacity: ease(f, L(1, 0.05), 12) }}>
          What is the <Mark on={tTarget}>lowest possible score</Mark> on one test?
        </span>
      </div>
      <StepDots x={1500} y={140} starts={[tTarget, tPush, tLeft, wf(scene, 5, 'check')]} />
      <Stage>
        <g opacity={ease(f, tBars, 12)}>
          {[0, 1, 2, 3].map((i) => {
            const isT = i === 3;
            const col = isT ? (four ? (f >= tSix ? PUR : PUR) : GREY) : green ? GRN : GREY;
            const wob = i < 3 ? wobble(f, landed(i), 6) : 0;
            const lab = isT && f >= tPush && f < tSix ? '?' : f < tNinety ? '' : undefined;
            return (
              <g key={i} transform={`translate(0 ${-wob})`}>
                <Bar i={i} v={v(i)} color={col} label={lab} ghost={isT && f >= tPush && f < tSix + 14 ? 90 : undefined} />
              </g>
            );
          })}
        </g>
        <WallLine x1={290} y1={WALL_Y} x2={960} y2={WALL_Y} o={ease(f, tWall, 12)} />
      </Stage>
      <Say x={165} y={WALL_Y - 28} w={240} align="center" start={tWall} size={48} color={WALL} weight={900}>max 100</Say>
      {f >= tSix + 6 && (
        <div style={{ position: 'absolute', left: BX(3) - 5, top: 440, opacity: ease(f, tSix + 6, 10), background: AMB, color: '#fff', borderRadius: 999, padding: '0 24px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>what’s left</div>
      )}
      {/* the fixed total, and the arithmetic */}
      <EqSplit x={1180} y={290} left="4 \times 90" right="= 360" start={wf(scene, 2, 'four times')} start2={wf(scene, 2, 'three hundred')} size={64} />
      <Eq x={1180} y={378} tex="3 \times 100 = 300" start={wf(scene, 4, 'three hundred')} size={64} color={GRN_D} />
      <EqSplit x={1180} y={468} left="360 - 300" right="= 60" start={wf(scene, 4, 'three hundred sixty')} start2={tSix} size={64} />
      <div style={{ position: 'absolute', left: 1180, top: 570, display: 'flex', gap: 14 }}>
        {[100, 100, 100, 60].map((n, i) => (
          <SlotChip key={i} x={i * 154} y={0} size={110} font={56} v={n} color={i < 3 ? GRN : AMB} start={wf(scene, 5, i < 3 ? 'one hundred' : 'sixty', 0, 0, i < 3 ? i : 0)} o={f >= wf(scene, 5, i < 3 ? 'one hundred' : 'sixty', 0, 0, i < 3 ? i : 0) ? 1 : 0} />
        ))}
      </div>
      <Eq x={1180} y={695} tex="\text{mean}=360\div 4=90" start={wf(scene, 5, 'mean')} size={56} />
      <Stamp x={1816} y={702} ok start={wf(scene, 5, 'works')} size={60} />
      <Chime at={wf(scene, 5, 'works')} />
      {[0, 1, 2].map((i) => <Thunk key={i} at={landed(i)} />)}
    </>
  );
};

// ---------------------------------------------------------------- safe
export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tDrop = wf(scene, 0, 'dropped');
  const tUp = wf(scene, 0, 'go up');
  const tBack = lineEnd(scene, 0);
  const d1 = ease(f, tDrop, 12) * (1 - ease(f, tBack, 12));
  const d4 = ease(f, tUp, 12) * (1 - ease(f, tBack, 12));
  const t60 = wf(scene, 1, 'sixty');
  const t60b = wf(scene, 1, 'sixty', 0, 0, 1);
  const vals = [100 - 5 * d1, 100, 100, 60 + 5 * d4];
  const arrow = (cx: number, y1: number, y2: number, color: string, o: number) =>
    o > 0 && (
      <g opacity={o} stroke={color} strokeWidth={9} strokeLinecap="round" fill="none">
        <line x1={cx} y1={y1} x2={cx} y2={y2} />
        <path d={`M ${cx - 20} ${y2 + (y2 > y1 ? -26 : 26)} L ${cx} ${y2} L ${cx + 20} ${y2 + (y2 > y1 ? -26 : 26)}`} />
      </g>
    );
  return (
    <>
      <Stage>
        {[0, 1, 2, 3].map((i) => (
          <Bar key={i} i={i} v={vals[i]} color={i === 3 ? PUR : GRN} />
        ))}
        <WallLine x1={290} y1={WALL_Y} x2={960} y2={WALL_Y} />
        {arrow(BX(0) + 55, WALL_Y - 120, WALL_Y - 70, RED, d1)}
        {arrow(BX(3) + 55, BASE - 60 * PX - 40, BASE - 60 * PX - 110, GRN_D, d4)}
        <WallLine x1={BX(3) - 30} y1={BASE - 60 * PX} x2={BX(3) + 140} y2={BASE - 60 * PX} o={ease(f, t60, 10)} w={8} />
      </Stage>
      <Say x={165} y={WALL_Y - 28} w={240} align="center" start={0} size={48} color={WALL} weight={900}>max 100</Say>
      <Say x={1100} y={250} w={760} start={tDrop} out={t60 - 6} size={56} color={C.ink} weight={900}>
        <span style={{ color: RED }}>any drop elsewhere</span> →<br />the last score goes <span style={{ color: GRN_D }}>UP</span>
      </Say>
      <Say x={1100} y={330} w={760} start={t60} size={60} color={AMB} weight={900}>60 is the floor</Say>
      <Stamp x={1100} y={450} ok start={t60b} text="the check reached it" size={84} />
      <Chime at={t60b} />
    </>
  );
};

void [Mk, win, RED, Tex];
