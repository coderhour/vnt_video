import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { TX, TY, RX, Found } from './scenes1';
import {
  AnsChip, BarGroup, Bad, Bracket, Chip, Tabs, Good, Lbl, MED, MED_SOFT, MEAN, MEAN_SOFT, MUTED, OK, OK_SOFT, RED, RED_SOFT, SAT, SAT_SOFT, TICK, TexChip, TexRow, TextRow, Tile, TileRow, VALS, WinD, bump, hop, lerp, tilesAt, weekSlot, cv,
} from './parts';

// ---------------- graph: solution 2 ----------------
const PX0 = 220;
const PU = 42; // px per Saturday cup (s)
const PY0 = 710;
const PC = 71; // px per cup per day
const xs = (s: number) => PX0 + PU * s;
const yv = (v: number) => PY0 - (v - 12) * PC;
const meanAt = (s: number) => (80 + s) / 6;

const Draw: React.FC<{ d: string; color: string; p: number; w?: number; dash?: string }> = ({ d, color, p, w = 11, dash }) =>
  p <= 0.001 ? null : dash ? <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray={dash} opacity={p} /> : <path d={d} pathLength={1} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />;

export const Graph: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const axis = ease(f, 0, 16);
  const pMean = ease(f, s(2, 0.3), 40);
  const pFlat1 = ease(f, s(3, 0.3), 36);
  const pClimb = ease(f, s(4, 0.08), 32);
  const pFlat2 = ease(f, s(4, 0.55), 30);
  const triMean = ease(f, s(2, 0.72), 12);
  const triClimb = ease(f, s(4, 0.42), 12);
  const dots = [ease(f, s(5, 0.3), 8), ease(f, s(5, 0.55), 8), ease(f, s(5, 0.78), 8)];
  const dotPulse = [bump(f, s(5, 0.32), 20), bump(f, s(5, 0.57), 20), bump(f, s(5, 0.8), 20)];
  const drops = [ease(f, s(6, 0.12), 12), ease(f, s(6, 0.3), 12), ease(f, s(6, 0.5), 12)];
  const cross = [
    { x: xs(7), y: yv(14.5), lab: '7', ok: true },
    { x: xs(17.5), y: yv(16.25), lab: '17.5', ok: false },
    { x: xs(25), y: yv(17.5), lab: '25', ok: true },
  ];
  const pick = ease(f, s(7, 0.15), 12);
  return (
    <>
      <Stage>
        <g opacity={axis}>
          {[12, 16, 20].map((v) => (
            <g key={v}>
              <line x1={PX0} x2={xs(30)} y1={yv(v)} y2={yv(v)} stroke="#e1e5ee" strokeWidth={3} />
              <Lbl x={PX0 - 18} y={yv(v)} text={String(v)} anchor="end" size={48} weight={700} color={MUTED} />
            </g>
          ))}
          {[0, 5, 10, 15, 20, 25, 30].map((v) => (
            <g key={v}>
              <line x1={xs(v)} x2={xs(v)} y1={PY0} y2={PY0 + 14} stroke={C.ink} strokeWidth={5} />
              <Lbl x={xs(v)} y={PY0 + 46} text={String(v)} size={48} weight={700} color={MUTED} />
            </g>
          ))}
          <line x1={PX0} x2={xs(30) + 10} y1={PY0} y2={PY0} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <line x1={PX0} x2={PX0} y1={PY0} y2={yv(20) - 20} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        </g>
        <Lbl x={xs(15)} y={PY0 + 98} text="s (Saturday cups)" size={50} color={SAT} o={axis} sc={1 + 0.1 * bump(f, s(1, 0.15), 24)} />
        <g transform={`translate(70 ${yv(16)}) rotate(-90)`}>
          <Lbl x={0} y={0} text="cups per day" size={50} color={C.blue} o={axis} sc={1 + 0.1 * bump(f, s(1, 0.6), 24)} />
        </g>
        {/* the median's two flat levels, labelled on the axis */}
        {[14.5, 17.5].map((v, i) => {
          const o = ease(f, i === 0 ? s(3, 0.4) : s(4, 0.72), 10);
          return (
            <g key={v}>
              <line x1={PX0} x2={xs(30)} y1={yv(v)} y2={yv(v)} stroke={MED} strokeWidth={3} strokeDasharray="10 10" opacity={0.4 * o} />
              <Lbl x={PX0 - 18} y={yv(v)} text={String(v)} anchor="end" size={48} weight={900} color={MED} o={o} />
            </g>
          );
        })}
        {/* mean */}
        <Draw d={`M ${xs(0)} ${yv(meanAt(0))} L ${xs(30)} ${yv(meanAt(30))}`} color={MEAN} p={pMean} />
        {/* median */}
        <Draw d={`M ${xs(0)} ${yv(14.5)} L ${xs(14)} ${yv(14.5)}`} color={MED} p={pFlat1} />
        <Draw d={`M ${xs(14)} ${yv(14.5)} L ${xs(20)} ${yv(17.5)}`} color={MED} p={pClimb} />
        <Draw d={`M ${xs(20)} ${yv(17.5)} L ${xs(30)} ${yv(17.5)}`} color={MED} p={pFlat2} />
        {/* step triangles */}
        {triMean > 0.01 && (
          <g opacity={triMean}>
            <path d={`M ${xs(21)} ${yv(meanAt(21))} L ${xs(22)} ${yv(meanAt(21))} L ${xs(22)} ${yv(meanAt(22))}`} stroke={C.ink} strokeWidth={4} fill="none" />
            <Lbl x={xs(21.5)} y={yv(meanAt(21)) + 34} text="1" size={48} color={C.ink} />
            <foreignObject x={xs(22) + 14} y={yv(meanAt(21)) + 10} width={160} height={200} overflow="visible">
              <Tex tex="\dfrac{1}{6}" size={60} color={MEAN} />
            </foreignObject>
          </g>
        )}
        {triClimb > 0.01 && (
          <g opacity={triClimb}>
            <path d={`M ${xs(14.5)} ${yv(14.75)} L ${xs(15.5)} ${yv(14.75)} L ${xs(15.5)} ${yv(15.25)}`} stroke={C.ink} strokeWidth={4} fill="none" />
            <Lbl x={xs(15)} y={yv(14.75) + 34} text="1" size={48} color={C.ink} />
            <foreignObject x={xs(15.5) + 12} y={yv(15.0) - 26} width={160} height={200} overflow="visible">
              <Tex tex="\dfrac{1}{2}" size={60} color={MED} />
            </foreignObject>
          </g>
        )}
        {/* crossings */}
        {cross.map((c, i) => (
          <g key={i}>
            {drops[i] > 0.01 && <line x1={c.x} x2={c.x} y1={c.y} y2={lerp(c.y, PY0, drops[i])} stroke={c.ok ? OK : RED} strokeWidth={5} strokeDasharray="12 10" />}
            {dots[i] > 0.01 && (
              <circle cx={c.x} cy={c.y} r={(14 + 10 * dotPulse[i]) * dots[i]} fill={drops[i] > 0.5 && !c.ok ? '#fff' : drops[i] > 0.5 ? OK : C.ink} stroke={drops[i] > 0.5 && !c.ok ? RED : '#fff'} strokeWidth={drops[i] > 0.5 && !c.ok ? 7 : 5} />
            )}
            {drops[i] > 0.4 && <Lbl x={c.x - 18} y={PY0 - 60} text={c.lab} anchor="end" size={54} color={c.ok ? OK : RED} o={drops[i]} />}
            {c.ok ? <Good x={c.x + 40} y={PY0 - 60} o={drops[i] > 0.4 ? drops[i] : 0} s={24} /> : <Bad x={c.x + 40} y={PY0 - 60} o={drops[i] > 0.4 ? drops[i] : 0} s={24} />}
          </g>
        ))}
      </Stage>
      {/* right panel: what each curve is */}
      <div style={{ position: 'absolute', left: 1530, top: 112, width: 350, background: C.card, borderRadius: 26, borderLeft: `14px solid ${MEAN}`, padding: '14px 24px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, s(2, 0.3)) }}>
        <div style={{ fontSize: 54, fontWeight: 900, color: MEAN }}>mean</div>
        <Tex tex="\dfrac{80+s}{6}" size={70} />
      </div>
      <div style={{ position: 'absolute', left: 1530, top: 398, width: 350, background: C.card, borderRadius: 26, borderLeft: `14px solid ${MED}`, padding: '14px 24px 18px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, s(3, 0.25)) }}>
        <div style={{ fontSize: 54, fontWeight: 900, color: MED }}>median</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, s(3, 0.4), 10) }}>
          <span style={{ fontSize: 34, fontWeight: 800, color: MUTED, width: 96, whiteSpace: 'nowrap' }}>s ≤ 14</span>
          <span style={{ fontSize: 56, fontWeight: 900 }}>14.5</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, s(4, 0.12), 10) }}>
          <span style={{ fontSize: 34, fontWeight: 800, color: MUTED, width: 96, whiteSpace: 'nowrap' }}>14–20</span>
          <Tex tex="\dfrac{s+15}{2}" size={58} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, s(4, 0.66), 10) }}>
          <span style={{ fontSize: 34, fontWeight: 800, color: MUTED, width: 96, whiteSpace: 'nowrap' }}>s ≥ 20</span>
          <span style={{ fontSize: 56, fontWeight: 900 }}>17.5</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 260, top: 140, opacity: pick, transform: `translateY(${(1 - pick) * 16}px)` }}>
        <div style={{ display: 'inline-block', background: C.card, border: `5px solid ${C.blue}`, borderRadius: 999, padding: '6px 34px', fontSize: 48, fontWeight: 900, color: C.blue, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>Pick it when you fear missing a case</div>
      </div>
    </>
  );
};

// ---------------- traps ----------------
const Pills: React.FC<{ lit: number }> = ({ lit }) => (
  <div style={{ display: 'flex', gap: 14 }}>
    {['small', 'middle', 'big'].map((t, i) => (
      <div key={t} style={{ fontSize: 40, fontWeight: 800, padding: '2px 26px', borderRadius: 999, border: `4px solid ${i === lit ? RED : C.line}`, background: i === lit ? RED_SOFT : 'transparent', color: i === lit ? RED : MUTED }}>
        {t}
      </div>
    ))}
  </div>
);

const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; letter: string; value: string; reason: string; children?: React.ReactNode; bad?: number }> = ({ x, y, w, h, start, letter, value, reason, children, bad = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, border: `6px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12) }}>
      <div style={{ position: 'absolute', left: 30, top: 14, display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: MUTED }}>{letter}</div>
        <div style={{ fontSize: 88, fontWeight: 900, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 48, fontWeight: 800, color: RED }}>{reason}</div>
      </div>
      {bad > 0 && (
        <svg width={80} height={80} style={{ position: 'absolute', right: 24, top: 20, opacity: bad }}>
          <Bad x={40} y={40} s={24} />
        </svg>
      )}
      {children}
    </div>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const badB = ease(f, s(3, 0.78), 10);
  return (
    <>
      <TrapCard x={60} y={120} w={940} h={210} start={s(0, 0.05)} letter="A" value="7" reason="only the small case">
        <div style={{ position: 'absolute', left: 30, top: 130 }}>
          <Pills lit={0} />
        </div>
      </TrapCard>
      <TrapCard x={1020} y={120} w={840} h={210} start={s(1, 0.05)} letter="C" value="25" reason="only the big case">
        <div style={{ position: 'absolute', left: 30, top: 130 }}>
          <Pills lit={2} />
        </div>
      </TrapCard>
      <TrapCard x={60} y={345} w={940} h={490} start={s(2, 0.05)} letter="B" value="17" reason="only the middle case" bad={badB}>
        <div style={{ position: 'absolute', left: 30, top: 106 }}>
          <Pills lit={1} />
        </div>
        <TexRow x={30} y={160} tex="17.5 \to 17" start={s(2, 0.55)} size={56} />
        <TextRow x={360} y={172} start={s(2, 0.7)} size={46} color={RED} weight={900}>
          rounded down
        </TextRow>
        <TexRow x={30} y={236} tex="11,\ 14,\ 15,\ 17,\ 20,\ 20" start={s(3, 0.12)} size={54} />
        <div style={{ position: 'absolute', left: 30, top: 318, display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap' }}>
          <div style={{ opacity: ease(f, s(3, 0.4), 10) }}>
            <Tex tex="\text{median}=16" size={52} color={MED} />
          </div>
          <div style={{ opacity: ease(f, s(3, 0.75), 10) }}>
            <Tex tex="\ne" size={80} color={RED} />
          </div>
          <div style={{ opacity: ease(f, s(3, 0.58), 10) }}>
            <Tex tex="\text{mean}=\dfrac{97}{6}" size={62} color={MEAN} />
          </div>
        </div>
      </TrapCard>
      <TrapCard x={1020} y={345} w={840} h={275} start={s(4, 0.05)} letter="E" value="42" reason="17 + 25">
        <TexRow x={30} y={118} tex="17+25=42" start={s(4, 0.3)} size={60} />
        <TexRow x={30} y={185} tex="\text{missed the } \cancel{7}" start={s(4, 0.62)} size={52} color={RED} />
      </TrapCard>
      <div style={{ position: 'absolute', left: 1020, top: 638, width: 840, height: 190, background: C.card, borderRadius: 28, border: `6px solid ${C.blue}`, padding: '10px 34px', fontSize: 42, fontWeight: 800, lineHeight: 1.28, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, s(5, 0.15), 12) }}>
        Habit: when the unknown can move the median, <span style={{ color: C.blue }}>try every place it can land.</span>
      </div>
    </>
  );
};

// ---------------- variant ----------------
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const wed = lerp(11, 12, ease(f, s(0, 0.55), 14));
  return (
    <>
      <Stage>
        <BarGroup ox={40} oy={700} k={2.3} vals={[14, 20, wed, 20, 15]} hl={2} sat="dashed" />
      </Stage>
      <TextRow x={110} y={150} start={2} size={52} color={C.ink} weight={900}>
        Jo&apos;s lemonade sales
      </TextRow>
      <div style={{ position: 'absolute', left: 1020, top: 210, width: 840, background: C.card, borderRadius: 30, border: `6px solid ${SAT}`, padding: '22px 40px', fontSize: 58, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, s(0, 0.4)) }}>
        Wednesday: <span style={{ color: SAT }}>12 cups</span> instead of 11.
      </div>
      <div style={{ position: 'absolute', left: 1020, top: 460, width: 840, background: C.card, borderRadius: 30, padding: '22px 40px', fontSize: 56, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, s(1, 0.1)) }}>
        Sum of all the possible Saturday numbers?
        <span style={{ marginLeft: 20, color: '#fff', background: C.blue, borderRadius: 999, padding: '0 28px', fontWeight: 900 }}>?</span>
      </div>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <BarGroup ox={30} oy={640} k={1.75} vals={[14, 20, 12, 20, 15]} hl={2} sat="dashed" valSize={46} daySize={36} tickSize={40} />
      </Stage>
      <div style={{ position: 'absolute', left: 740, top: 190, width: 640, background: C.card, borderRadius: 30, padding: '24px 36px', fontSize: 50, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, -30) }}>
        Wednesday: <span style={{ color: SAT }}>12 cups</span> instead of 11.
        <div style={{ marginTop: 14 }}>Sum of all the possible Saturday numbers?</div>
      </div>
      <Countdown scene={scene} seconds={5} x={1640} y={480} tick={TICK} />
    </>
  );
};

// ---------------- variant answer ----------------
export const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const w = hop(f, [[0, 5], [s(1, 0.1), 0], [s(2, 0.1), 5], [s(3, 0.1), 2], [s(3, 0.5), 3]]);
  const inR = (a: number, b: number) => f >= a && f < b;
  const lab = inR(s(4, 0.25), 1e9) ? '18' : inR(s(2, 0.62), s(3, 0)) ? '24' : inR(s(1, 0.78), s(2, 0)) ? '6' : 's';
  const MEANV = '\\text{mean}=\\dfrac{81+s}{6}';
  const tiles: Tile[] = [12, 14, 15, 20, 20].map((v, r) => ({ key: `v${r}`, label: String(v), slot: weekSlot(r, w), kind: 'grey' }));
  tiles.push({ key: 's', label: lab, slot: w, kind: 'amber' });
  const ring = ease(f, s(1, 0.1), 10);
  const goodMid = ease(f, s(4, 0.6), 10) > 0.5;
  const end5 = s(5, 0);
  return (
    <>
      <Tabs x={TX} y={120} active={f < s(1, 0) ? -1 : f < s(2, 0) ? 0 : f < s(3, 0) ? 2 : 1} start={[s(0, 0.75), s(0, 0.8), s(0, 0.85)]} state={goodMid ? ['none', 'good', 'none'] : undefined} />
      <TexChip x={TX} y={204} start={s(0, 0.2)} tex={MEANV} color={MEAN} bg={MEAN_SOFT} size={66} />
      <TileRow x={TX} y={TY} tiles={tiles} ring={ring} />
      <Bracket x={TX} y={TY + 130} start={s(1, 0.1)} />
      <TexChip x={TX} y={TY + 170} start={s(1, 0.1)} end={s(2, 0)} tex="\text{median}=14.5" color={MED} bg={MED_SOFT} size={66} />
      <TexChip x={TX} y={TY + 170} start={s(2, 0.1)} end={s(3, 0)} tex="\text{median}=17.5" color={MED} bg={MED_SOFT} size={66} />
      <TexChip x={TX} y={TY + 170} start={s(3, 0.1)} tex="\text{median}=\dfrac{s+15}{2}" color={MED} bg={MED_SOFT} size={66} />
      <TexRow x={RX} y={196} tex="12+14+15+20+20=81" start={s(0, 0.45)} size={50} end={s(5, 0)} />
      <TexRow x={RX} y={290} tex="6\times14.5=87" start={s(1, 0.3)} size={72} end={s(2, 0)} />
      <TexRow x={RX} y={395} tex="87-81=6" start={s(1, 0.58)} size={72} end={s(2, 0)} />
      <TexRow x={RX} y={510} tex="s=6" start={s(1, 0.84)} size={84} box={OK} end={s(2, 0)} />
      <TexRow x={RX} y={290} tex="6\times17.5=105" start={s(2, 0.3)} size={72} end={s(3, 0)} />
      <TexRow x={RX} y={395} tex="105-81=24" start={s(2, 0.58)} size={72} end={s(3, 0)} />
      <TexRow x={RX} y={510} tex="s=24" start={s(2, 0.84)} size={84} box={OK} end={s(3, 0)} />
      <TexRow x={RX} y={310} tex="81+s=3s+45" start={s(3, 0.3)} size={72} end={end5} />
      <TexRow x={RX} y={430} tex="2s=36" start={s(3, 0.7)} size={72} end={end5} />
      <TexRow x={RX} y={550} tex="s=18" start={s(4, 0.25)} size={84} box={OK} end={end5} />
      <TexChip x={RX} y={705} start={s(4, 0.5)} tex="14 \le 18 \le 20 \ \checkmark" color={OK} bg="#fff" size={56} end={end5} />
      <Found text="found: 6" start={s(1, 0.92)} end={s(2, 0.9)} />
      <Found text="found: 6, 24" start={s(2, 0.92)} end={s(4, 0.55)} />
      <Found text="found: 6, 24, 18" start={s(4, 0.57)} end={end5} />
      <TexRow x={RX} y={300} tex="6+18+24" start={s(5, 0.2)} size={90} />
      <TexRow x={RX} y={440} tex="=48" start={s(5, 0.72)} size={110} color={OK} />
      <AnsChip x={RX + 380} y={620} start={s(5, 0.93)} size={72} w={760}>
        48 ✓
      </AnsChip>
    </>
  );
};

// ---------------- recap ----------------
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const l0 = fadeTo(f, s(1, 0), 0, 12);
  const w = hop(f, [[0, 5], [s(0, 0.45), 0], [s(0, 0.62), 2], [s(0, 0.8), 5]]);
  const steps = [
    { n: '1', t: 'Split by where the unknown lands', c: C.blue, at: s(1, 0.08) },
    { n: '2', t: 'Solve each case', c: MEAN, at: s(1, 0.42) },
    { n: '3', t: 'Check it lands there', c: OK, at: s(1, 0.7) },
  ];
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: l0 }}>
        <div style={{ position: 'absolute', left: 140, top: 150, width: 1600, textAlign: 'center', background: C.card, borderRadius: 34, padding: '30px 50px', fontSize: 70, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 10px 34px rgba(30,40,80,0.08)', ...fadeUp(f, s(0, 0.05)) }}>
          When the unknown moves, <span style={{ color: MED }}>the median can move with it.</span>
        </div>
        <div style={{ opacity: ease(f, s(0, 0.3), 12) }}>
          <TileRow x={460} y={520} tiles={tilesAt([11, 14, 15, 20, 20], w, 's')} ring={ease(f, s(0, 0.35), 10)} />
        </div>
      </div>
      {steps.map((st, i) => (
        <div key={i} style={{ position: 'absolute', left: 260, top: 150 + i * 200, width: 1400, height: 160, background: C.card, borderRadius: 30, borderLeft: `18px solid ${st.c}`, display: 'flex', alignItems: 'center', gap: 36, padding: '0 50px', boxShadow: '0 10px 30px rgba(30,40,80,0.08)', ...fadeUp(f, st.at, 12) }}>
          <div style={{ width: 86, height: 86, borderRadius: '50%', background: st.c, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{st.n}</div>
          <div style={{ fontSize: 62, fontWeight: 900 }}>{st.t}</div>
        </div>
      ))}
      <SignOff start={s(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

void Chip;
void SAT_SOFT;
void MEAN_SOFT;
void OK_SOFT;
void TextRow;
void cv;
