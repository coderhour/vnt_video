import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { NUNITO } from '../../lib/fonts';
import { Chs, ChipAt } from './choices';
import { At, CASE, CaseCard, Clock, DemoGrid, Fly, GreenPill, SplitLines, STEPS, Tex, TimeChip, clockWidth } from './kit';
import { Chime, F, Mk, Say, TICK, Tag, VIO, win } from './parts';

const RED = C.red;
const CH3 = ['50', '78', '84', '87', '210'];
const Q3 = 'How many times a day are the four digits strictly increasing, like 12:34?';

const Card: React.FC<{ f: number; y: number; children: React.ReactNode; o?: number }> = ({ y, children, o = 1 }) => (
  <div style={{ position: 'absolute', left: 120, top: y, width: 1680, background: C.card, borderRadius: 26, padding: '20px 44px', fontSize: 50, fontWeight: 800, lineHeight: 1.3, opacity: o, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{children}</div>
);

// ================================================================= EXAMPLE 3
export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const size = 124;
  const ro = ease(f, L(0, 0.55), 12);
  return (
    <>
      <Clock x={110} y={130} text="12:34" size={size} stair={16} o={ease(f, L(0, 0.15), 12)} />
      <div style={{ position: 'absolute', left: 110 + clockWidth(size) + 70, top: 150, display: 'flex', alignItems: 'center', gap: 26, opacity: ro, transform: `translateX(${(1 - ro) * -24}px)`, fontSize: 92, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span>00:00</span>
        <span style={{ color: VIO }}>→</span>
        <span>23:59</span>
      </div>
      <div style={{ position: 'absolute', left: 120, top: 390, width: 1680, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '20px 44px', fontSize: 54, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, L(1, 0.05), 12) }}>{Q3}</div>
      <Chs x={120} y={600} size={76} gap={22} items={CH3.map((c, i) => ({ label: c, start: L(1, 0.5 + 0.08 * i) }))} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Clock x={100} y={130} text="12:34" size={96} stair={12} />
    <div style={{ position: 'absolute', left: 100 + clockWidth(96) + 50, top: 150, fontSize: 70, fontWeight: 900, whiteSpace: 'nowrap' }}>00:00 <span style={{ color: VIO }}>→</span> 23:59</div>
    <div style={{ position: 'absolute', left: 100, top: 350, width: 1200, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '24px 40px', fontSize: 48, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{Q3}</div>
    <Chs x={100} y={600} size={56} gap={16} items={CH3.map((c) => ({ label: c, start: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ----------------------------------------------------------------- slots strip
const SlotBox: React.FC<{ x: number; y: number; d?: string; color?: string; ring?: string; size?: number; o?: number }> = ({ x, y, d, color = C.ink, ring, size = 120, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: size, height: size * 1.25, boxSizing: 'border-box', opacity: o, border: `6px ${d ? 'solid' : 'dashed'} ${ring ?? '#c4c9d6'}`, borderRadius: size * 0.17, background: d ? '#fff' : 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, color }}>{d}</div>
);
const S3 = { s1: 630, s2: 770, s3: 1030, s4: 1170, y: 140 };

export const Ex3Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const lx = [120, 700, 1280];
  const minis = [['0', CASE[0]], ['1', CASE[1]], ['2', CASE[2]]];
  const ring1 = ease(f, L(0, 0.05), 8) * (1 - ease(f, L(0, 0.6), 10));
  const ring3 = ease(f, L(1, 0.05), 8);
  return (
    <>
      <SlotBox x={S3.s1} y={S3.y} ring={ring1 > 0.1 ? C.violet : undefined} />
      <SlotBox x={S3.s2} y={S3.y} />
      <div style={{ position: 'absolute', left: 930, top: S3.y + 8, width: 60, textAlign: 'center', fontSize: 110, fontWeight: 900 }}>:</div>
      <SlotBox x={S3.s3} y={S3.y} ring={ring3 > 0.1 ? C.amber : undefined} />
      <SlotBox x={S3.s4} y={S3.y} />
      <Say x={S3.s1 - 200} y={S3.y + 5} w={340} align="center" start={L(0, 0.2)} size={40} color={VIO} weight={900}>signal: first digit has only 3 options</Say>
      <Tag x={S3.s3 + 60} y={S3.y - 72} center start={L(1, 0.12)} color={C.amber} size={52}>≤ 5</Tag>
      <Say x={1330} y={S3.y + 40} w={520} align="left" start={L(1, 0.3)} size={42} color={C.muted} weight={800}>tens of the minutes</Say>
      <Stage>
        <SplitLines from={[S3.s1 + 60, S3.y + 150]} to={lx.map((x) => [x + 260, 420])} start={L(0, 0.3)} dur={26} />
      </Stage>
      {lx.map((x, i) => (
        <CaseCard key={i} x={x} y={420} w={520} h={400} color={CASE[i]} label={`First digit ${i}`} start={L(0, 0.55 + 0.08 * i)} fromPt={[S3.s1 + 60, S3.y + 150]}>
          <At x={0} y={150} w={520} center>
            <span style={{ fontSize: 100, fontWeight: 900, letterSpacing: 4 }}>
              <span style={{ color: minis[i][1] }}>{i}</span>
              <span style={{ color: '#b9bfcc' }}> _ : _ _</span>
            </span>
          </At>
        </CaseCard>
      ))}
    </>
  );
};

// ----------------------------------------------------------------- case 0
const Chip: React.FC<{ x: number; y: number; d: string; fill: string; ink: string; o: number }> = ({ x, y, d, fill, ink, o }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: 58, height: 62, opacity: o, transform: `scale(${0.7 + 0.3 * o})`, background: fill, color: ink, borderRadius: 12, fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
  );

const C0 = [
  { d: 2, n: 7 },
  { d: 3, n: 12 },
  { d: 4, n: 15 },
  { d: 5, n: 16 },
];
export const Ex3Case0: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cardT = [L(1, 0.15), L(1, 0.3), L(1, 0.45), L(1, 0.6)];
  const fillT = [L(2, 0.05), L(3, 0.05), L(4, 0.0), L(4, 0.5)];
  const cntT = [L(2, 0.85), L(3, 0.85), L(4, 0.42), L(4, 0.92)];
  const pos = (k: number) => ({ x: k % 2 === 0 ? 100 : 1010, y: k < 2 ? 200 : 470, w: 800, h: 255 });
  const flyT = [L(5, 0.02), L(5, 0.2), L(5, 0.38), L(5, 0.56)];
  const termX = [740, 870, 1010, 1150];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 104, fontSize: 64, fontWeight: 900, letterSpacing: 4, opacity: ease(f, 0, 10), whiteSpace: 'nowrap' }}>
        <span style={{ color: CASE[0] }}>0</span>
        <span style={{ color: '#b9bfcc' }}> _ : _ _</span>
      </div>
      <Tag x={470} y={104} start={L(0, 0.3)} color={VIO} size={42}>second ≥ 1 → third ≥ 2</Tag>
      <Tag x={1010} y={104} start={L(0, 0.7)} color={C.amber} size={42}>third ≤ 5</Tag>
      {C0.map((c, k) => {
        const p = pos(k);
        const before = range(c.d - 1).map((i) => i + 1);
        const after = range(9 - c.d).map((i) => c.d + 1 + i);
        const bx = 36;
        const ax = bx + before.length * 66 + 100;
        return (
          <CaseCard key={k} x={p.x} y={p.y} w={p.w} h={p.h} color={CASE[k]} label={`Third digit ${c.d}`} count={String(c.n)} start={cardT[k]} countStart={cntT[k]} fromPt={[330, 140]}>
            <At x={bx} y={74} o={F(f, fillT[k], 8)}><span style={{ fontSize: 32, fontWeight: 800, color: C.muted }}>second</span></At>
            <At x={ax} y={74} o={F(f, fillT[k] + 14, 8)}><span style={{ fontSize: 32, fontWeight: 800, color: C.muted }}>last</span></At>
            {before.map((d, i) => <Chip key={`b${d}`} x={bx + 66 * i} y={112} d={String(d)} fill={CASE[0]} ink="#fff" o={F(f, fillT[k] + 4 + 3 * i, 8)} />)}
            <At x={bx + before.length * 66 + 14} y={106} o={F(f, fillT[k] + 14, 8)}><span style={{ fontSize: 56, fontWeight: 900 }}>×</span></At>
            {after.map((d, i) => <Chip key={`a${d}`} x={ax + 66 * i} y={112} d={String(d)} fill={C.violet} ink="#fff" o={F(f, fillT[k] + 18 + 4 * i, 8)} />)}
            <At x={bx} y={180} o={F(f, fillT[k] + 40, 8)}><Tex tex={`${before.length}\\times ${after.length}=${c.n}`} size={60} /></At>
          </CaseCard>
        );
      })}
      {/* the counts fly into the sum */}
      {C0.map((c, k) => {
        const p = pos(k);
        return (
          <Fly key={k} from={[p.x + p.w - 63, p.y + 44]} to={[termX[k], 790]} start={flyT[k]} dur={18}>
            <GreenPill>{c.n}</GreenPill>
          </Fly>
        );
      })}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 742, display: 'flex', justifyContent: 'center', alignItems: 'center', whiteSpace: 'nowrap' }}>
        {['7', '+12', '+15', '+16'].map((t, k) => (
          <span key={k} style={{ opacity: ease(f, flyT[k] + 18, 6) }}><Tex tex={t} size={72} /></span>
        ))}
        <span style={{ opacity: ease(f, L(5, 0.78), 8) }}><Tex tex="=50" size={84} color={C.green} /></span>
      </div>
    </>
  );
};

// ----------------------------------------------------------------- case 1
const chips = (hour: number, mins: number[][]) => mins.flatMap((row, r) => row.map((m, i) => ({ t: `${hour}:${m}`, r, i })));
const M12 = [[34, 35, 36, 37, 38, 39], [45, 46, 47, 48, 49], [56, 57, 58, 59]];
const M13 = [[45, 46, 47, 48, 49], [56, 57, 58, 59]];
const M14 = [[56, 57, 58, 59]];

const TimeGrid: React.FC<{ cx: number; cy: number; hour: number; rows: number[][]; color: string; t0: number; dt: number; pitch?: number; rh?: number; w?: number }> = ({ cx, cy, hour, rows, color, t0, dt, pitch = 140, rh = 74, w = 132 }) => {
  const f = useCurrentFrame();
  let n = 0;
  return (
    <>
      {rows.map((row, r) =>
        row.map((m, i) => {
          const o = ease(f, t0 + dt * n++, 8);
          return <TimeChip key={`${r}-${i}`} x={cx + pitch * i} y={cy + rh * r} t={`${hour}:${m}`} color={color} o={o} w={w} />;
        }),
      )}
    </>
  );
};

export const Ex3Case1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const HOURS = [12, 13, 14];
  const NOPE = [15, 16, 17, 18, 19];
  const cp = (t: number) => (t > 0 ? pop(f, t) : 0);
  void cp;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 112, textAlign: 'center', ...fadeUp(f, L(0, 0.1), 12) }}>
        <Tex tex="1<\text{second}<\text{third}\le 5" size={64} />
      </div>
      {HOURS.map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: 200 + i * 150, top: 196, background: '#fff', border: `5px solid ${CASE[1]}`, borderRadius: 16, padding: '0 22px', fontSize: 60, fontWeight: 900, color: CASE[1], opacity: ease(f, L(1, 0.15 + 0.12 * i), 8), transform: `scale(${0.8 + 0.2 * ease(f, L(1, 0.15 + 0.12 * i), 8)})` }}>{h}</div>
      ))}
      {NOPE.map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: 740 + i * 120, top: 204, borderRadius: 14, padding: '0 14px', fontSize: 48, fontWeight: 900, color: '#a8aebb', border: `4px solid ${RED}`, background: '#fff', opacity: ease(f, L(1, 0.5 + 0.04 * i), 8), textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 6 }}>{h}</div>
      ))}
      <Say x={1340} y={276} w={560} align="center" start={L(1, 0.7)} size={34} color={RED} weight={800}>third digit would be over 5</Say>
      <CaseCard x={100} y={330} w={900} h={380} color={CASE[1]} label="Hour 12" count="15" start={L(2, 0.0)} countStart={L(2, 0.9)}>
        <TimeGrid cx={36} cy={86} hour={12} rows={M12} color={CASE[1]} t0={L(2, 0.1)} dt={Math.round(scene.lines[2].frames * 0.04)} />
      </CaseCard>
      <CaseCard x={1030} y={330} w={800} h={240} color={CASE[0]} label="Hour 13" count="9" start={L(3, 0.0)} countStart={L(3, 0.35)}>
        <TimeGrid cx={36} cy={84} hour={13} rows={M13} color={CASE[0]} t0={L(3, 0.05)} dt={3} />
      </CaseCard>
      <CaseCard x={1030} y={585} w={800} h={140} color={CASE[2]} label="Hour 14" count="4" start={L(3, 0.35)} countStart={L(3, 0.58)}>
        <TimeGrid cx={36} cy={80} hour={14} rows={M14} color={CASE[2]} t0={L(3, 0.4)} dt={3} />
      </CaseCard>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 742, display: 'flex', justifyContent: 'center', alignItems: 'center', whiteSpace: 'nowrap' }}>
        {['15', '+9', '+4'].map((t, k) => (
          <span key={k} style={{ opacity: ease(f, [L(2, 0.92), L(3, 0.4), L(3, 0.62)][k], 8) }}><Tex tex={t} size={68} /></span>
        ))}
        <span style={{ opacity: ease(f, L(3, 0.82), 8) }}><Tex tex="=28" size={80} color={C.green} /></span>
      </div>
    </>
  );
};

// ----------------------------------------------------------------- case 2
export const Ex3Case2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const BAD = [20, 21, 22];
  const eqO = ease(f, L(2, 0.12), 10);
  const chs = CH3.map((c, i) => ({ label: c, start: L(2, 0.0), right: i === 3 ? L(2, 0.82) : undefined }));
  return (
    <>
      {BAD.map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: 130 + i * 130, top: 128, borderRadius: 14, padding: '0 16px', fontSize: 54, fontWeight: 900, color: '#a8aebb', border: `4px solid ${RED}`, background: '#fff', opacity: ease(f, L(0, 0.12 + 0.05 * i), 8), textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 6 }}>{h}</div>
      ))}
      <div style={{ position: 'absolute', left: 520, top: 118, background: '#fff', border: `6px solid ${CASE[2]}`, borderRadius: 16, padding: '0 26px', fontSize: 66, fontWeight: 900, color: CASE[2], opacity: ease(f, L(0, 0.85), 8), transform: `scale(${0.8 + 0.2 * ease(f, L(0, 0.85), 8)})` }}>23</div>
      <div style={{ position: 'absolute', left: 690, top: 128, borderRadius: 14, padding: '0 16px', fontSize: 54, fontWeight: 900, color: '#a8aebb', border: `4px solid ${RED}`, background: '#fff', opacity: ease(f, L(0, 0.55), 8), textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 6 }}>24</div>
      <Say x={130} y={206} w={370} start={L(0, 0.25)} size={32} color={RED} weight={800}>second digit must be bigger than 2</Say>
      <Say x={690} y={206} w={300} start={L(0, 0.58)} size={32} color={RED} weight={800}>there is no hour 24</Say>
      <CaseCard x={180} y={330} w={1020} h={230} color={CASE[2]} label="Hour 23" count="9" start={L(1, 0.0)} countStart={L(1, 0.85)}>
        <TimeGrid cx={40} cy={84} hour={23} rows={[[45, 46, 47, 48, 49], [56, 57, 58, 59]]} color={CASE[2]} t0={L(1, 0.1)} dt={4} pitch={186} rh={70} w={170} />
      </CaseCard>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 585, textAlign: 'center', opacity: eqO, transform: `translateY(${(1 - eqO) * 18}px)` }}>
        <Tex tex="50+28+9=87" size={104} color={C.green} />
      </div>
      <Chs x={150} y={735} size={72} gap={26} items={chs} />
      <Chime at={L(2, 0.86)} />
      <Confetti x={1260} y={760} start={L(2, 0.83)} seed={13} />
    </>
  );
};

// ----------------------------------------------------------------- check
export const Ex3Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const CX = [190, 560, 930, 1300, 1680];
  const rt = [L(0, 0.15), L(0, 0.55), L(1, 0.15), undefined, L(2, 0.15)];
  const chs = CH3.map((c, i) => ({ label: c, start: 0, right: i === 3 ? -50 : undefined, red: rt[i] }));
  const note = (i: number, t: number, node: React.ReactNode) => (
    <div key={i} style={{ position: 'absolute', left: CX[i] - 180, top: 320, width: 360, textAlign: 'center', fontSize: 46, fontWeight: 800, color: RED, opacity: ease(f, t, 10), transform: `translateY(${(1 - ease(f, t, 10)) * 14}px)` }}>{node}</div>
  );
  return (
    <>
      {chs.map((c, i) => (
        <ChipAt key={i} cx={CX[i]} y={170} i={i} c={c} size={88} />
      ))}
      {note(0, L(0, 0.2), 'case 0 only')}
      {note(1, L(0, 0.6), 'forgot case 2')}
      {note(2, L(1, 0.25), 'case 0 without the ≤ 5 rule')}
      {note(4, L(2, 0.22), (
        <>
          <div>every set of 4 digits</div>
          <div>not all are times</div>
        </>
      ))}
    </>
  );
};

// ================================================================= TRAPS
const CardSvg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1720} height={700} viewBox="100 120 1720 700" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const Lb: React.FC<{ p: Pt; t: string; o: number; color?: string; size?: number }> = ({ p, t, o, color = C.ink, size = 46 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color} opacity={o} textAnchor="middle" dominantBaseline="central">{t}</text>
  );

const VENN_L = { c: [560, 520] as Pt, r: 230 };
const VENN_R = { c: [860, 520] as Pt, r: 230 };
const NL = [5, 15, 25, 35, 45];
const NLP: Pt[] = [[430, 440], [540, 440], [430, 520], [540, 520], [485, 600]];
const NR = [50, 51, 52, 53, 54, 56, 57, 58, 59];
const NRP: Pt[] = [[860, 440], [945, 440], [1030, 440], [860, 520], [945, 520], [1030, 520], [860, 600], [945, 600], [1030, 600]];

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w1 = win(f, 0, L(1, 0.0), 10);
  const w2 = win(f, L(1, 0.0), L(6, 0.0), 10);
  const w3 = win(f, L(6, 0.0), L(7, 0.0), 10);
  const w4 = win(f, L(7, 0.0), undefined, 10);
  const fl = (a: number) => ease(f, a, 8);
  // trap 1: apex 50 triangle (h=260), ghost apex-80 triangle
  const hh = 260;
  const aL = 121; // 260 * tan(25)
  const aR = 218; // 260 * tan(40)
  const tri1: Pt[] = [[400, 330], [400 - aL, 330 + hh], [400 + aL, 330 + hh]];
  const tri2: Pt[] = [[900, 330], [900 - aR, 330 + hh], [900 + aR, 330 + hh]];
  const t1 = [L(0, 0.5), L(0, 0.68), L(0, 0.78), L(0, 0.9)];
  const outT = L(4, 0.0);
  return (
    <>
      {/* ---------------- trap 1 */}
      <CaseCard x={100} y={120} w={1720} h={700} color={RED} label="Trap 1: a missing case" start={0} o={w1}>
        <CardSvg>
          <Poly pts={tri1} progress={ease(f, t1[0], 24)} color={CASE[0]} width={8} fill={CASE[0]} fillOpacity={0.1} />
          <Poly pts={tri2} progress={ease(f, t1[1], 18)} color="#9aa1b1" width={7} dashed />
          <Lb p={[400, 450]} t="50°" o={fl(t1[0] + 20)} />
          <Lb p={[400 - 175, 570]} t="65°" o={fl(t1[0] + 24)} />
          <Lb p={[400 + 175, 570]} t="65°" o={fl(t1[0] + 24)} />
          <Lb p={[900, 500]} t="?" o={fl(t1[1] + 12)} color="#9aa1b1" size={90} />
        </CardSvg>
        <At x={1100} y={190} o={F(f, t1[2], 8)}><span style={{ fontSize: 54, fontWeight: 900, color: RED }}>one case: 65° ✗</span></At>
        <At x={1100} y={300} o={F(f, t1[2] + 10, 8)}><span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>missing the other triangle</span></At>
        <At x={1100} y={400} o={F(f, t1[3], 8)}><Tex tex="65^\circ+80^\circ=145^\circ" size={60} color={C.green} /></At>
      </CaseCard>
      {/* ---------------- trap 2 */}
      <CaseCard x={100} y={120} w={1720} h={700} color={RED} label="Trap 2: cases that overlap" start={L(1, 0)} o={w2}>
        <At x={36} y={70} o={F(f, L(1, 0.5), 10)}><span style={{ fontSize: 46, fontWeight: 800 }}>How many numbers from 1 to 60 have a digit 5?</span></At>
        <CardSvg>
          <g transform="translate(0 20)">
            <g opacity={ease(f, L(2, 0.0), 12)}>
              <circle cx={VENN_L.c[0]} cy={VENN_L.c[1]} r={VENN_L.r} fill={CASE[0]} fillOpacity={0.12} stroke={CASE[0]} strokeWidth={7} />
            </g>
            <g opacity={ease(f, L(2, 0.5), 12)}>
              <circle cx={VENN_R.c[0]} cy={VENN_R.c[1]} r={VENN_R.r} fill={CASE[1]} fillOpacity={0.12} stroke={CASE[1]} strokeWidth={7} />
            </g>
            {NL.map((n, i) => <Lb key={n} p={NLP[i]} t={String(n)} o={fl(L(2, 0.05 + 0.07 * i))} size={42} />)}
            {NR.map((n, i) => <Lb key={n} p={NRP[i]} t={String(n)} o={fl(L(2, 0.55 + 0.04 * i))} size={42} />)}
            <g opacity={fl(L(3, 0.45))}>
              <rect x={668} y={486} width={84} height={64} rx={14} fill="#fff" stroke={C.amber} strokeWidth={6} />
            </g>
            <Lb p={[710, 520]} t="55" o={fl(L(3, 0.45))} size={42} color={C.amber} />
            <Lb p={[560, 262]} t="units digit 5" o={fl(L(2, 0.0))} color={CASE[0]} size={40} />
            <Lb p={[860, 262]} t="tens digit 5" o={fl(L(2, 0.5))} color={CASE[1]} size={40} />
            <Lb p={[560, 782]} t="6 numbers" o={fl(L(2, 0.35))} color={CASE[0]} size={44} />
            <Lb p={[860, 782]} t="10 numbers" o={fl(L(2, 0.9))} color={CASE[1]} size={44} />
          </g>
        </CardSvg>
        {/* 16? No! */}
        <div style={{ opacity: ease(f, L(3, 0.05), 8) * (1 - ease(f, outT, 8)) }}>
          <At x={1130} y={240}><span style={{ fontSize: 46, fontWeight: 900, color: C.amber }}>55 is in both circles</span></At>
          <div style={{ position: 'absolute', left: 1130, top: 340 }}>
            <Tex tex="6+10=16" size={64} color={RED} />
            <svg width={420} height={20} style={{ position: 'absolute', left: -6, top: 36 }}><line x1={0} y1={10} x2={380 * ease(f, L(3, 0.3), 10)} y2={10} stroke={RED} strokeWidth={9} strokeLinecap="round" /></svg>
          </div>
        </div>
        {/* the fix: two lanes that don't overlap */}
        <CaseCard x={1030} y={150} w={670} h={150} color={CASE[1]} label="tens digit 5" labelSize={34} count="10" start={L(4, 0.3)} countStart={L(4, 0.8)}>
          <At x={36} y={84}><span style={{ fontSize: 50, fontWeight: 900 }}>50–59</span></At>
        </CaseCard>
        <CaseCard x={1030} y={325} w={670} h={190} color={CASE[0]} label="other tens digit, units 5" labelSize={34} count="5" start={L(5, 0.05)} countStart={L(5, 0.45)}>
          <At x={36} y={84}><span style={{ fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap' }}>5, 15, 25, 35, 45</span></At>
        </CaseCard>
        <At x={1030} y={550} o={F(f, L(5, 0.7), 8)}><Tex tex="10+5=15" size={80} color={C.green} /></At>
      </CaseCard>
      {/* ---------------- trap 3 */}
      <CaseCard x={100} y={120} w={1720} h={700} color={RED} label="Trap 3: a case that can't happen" start={L(6, 0)} o={w3}>
        <div style={{ position: 'absolute', left: 0, top: 150, width: 1720, display: 'flex', justifyContent: 'center' }}>
          <div style={{ position: 'relative', width: 574, height: 260, opacity: ease(f, L(6, 0.2), 10) }}>
            <Clock x={0} y={0} text="24:__" size={170} stair={0} />
            <svg width={574} height={260} viewBox="0 0 574 260" style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L(6, 0.4), 8) }}>
              <line x1={60} y1={30} x2={60 + 454 * ease(f, L(6, 0.4), 10)} y2={30 + 200 * ease(f, L(6, 0.4), 10)} stroke={RED} strokeWidth={22} strokeLinecap="round" />
              <line x1={514} y1={30} x2={514 - 454 * ease(f, L(6, 0.45), 10)} y2={30 + 200 * ease(f, L(6, 0.45), 10)} stroke={RED} strokeWidth={22} strokeLinecap="round" />
            </svg>
          </div>
        </div>
        <At x={0} y={450} w={1720} center o={F(f, L(6, 0.45), 10)}><span style={{ fontSize: 64, fontWeight: 900, color: RED }}>no such time</span></At>
        <At x={0} y={550} w={1720} center o={F(f, L(6, 0.72), 10)}><span style={{ fontSize: 56, fontWeight: 800 }}>check that every case is real</span></At>
      </CaseCard>
      {/* ---------------- when NOT to use it */}
      <CaseCard x={100} y={120} w={1720} h={640} color={RED} label="When NOT to use casework" start={L(7, 0)} o={w4}>
        <div style={{ position: 'absolute', left: 0, top: 130, width: 1720, display: 'flex', justifyContent: 'center' }}>
          <div style={{ position: 'relative', width: 1000, height: 150 }}>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', border: `6px solid ${RED}`, borderRadius: 40, fontSize: 84, fontWeight: 900, color: RED, opacity: 1 - ease(f, L(8, 0.05), 10), transform: `scale(${1 - 0.1 * ease(f, L(8, 0.05), 10)})` }}>Casework?</div>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.green, borderRadius: 40, fontSize: 84, fontWeight: 900, color: '#fff', opacity: ease(f, L(8, 0.1), 10), transform: `scale(${0.9 + 0.1 * ease(f, L(8, 0.1), 10)})` }}>Count the opposite</div>
          </div>
        </div>
        <At x={0} y={330} w={1720} center o={F(f, L(7, 0.6), 10)}><span style={{ fontSize: 64, fontWeight: 900 }}>at least one <span style={{ color: VIO }}>→</span> the complement</span></At>
        <At x={0} y={460} w={1720} center o={F(f, L(8, 0.55), 10)}>
          <span style={{ display: 'inline-block', background: C.violetSoft, border: `5px solid ${VIO}`, borderRadius: 999, padding: '4px 36px', fontSize: 46, fontWeight: 900, color: VIO }}>Core Formula: Probability and the complement</span>
        </At>
      </CaseCard>
    </>
  );
};

// ================================================================= SUMMARY
const SUM_SIG = ['A different rule', 'All possible values', 'One thing, few options'];
const SUM_EX = ['Triangle: top or base → 145°', '3553-style: zero or no zero → 243', 'Clock: first digit 0, 1, 2 → 87'];
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 100, width: 1720, height: 730, boxSizing: 'border-box', background: C.card, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', padding: '20px 50px' }}>
        <div style={{ fontSize: 92, fontWeight: 900, color: VIO, lineHeight: 1.1, ...fadeUp(f, 0, 12) }}>Casework</div>
        <div style={{ display: 'flex', gap: 44, marginTop: 8 }}>
          <div style={{ flex: 1, ...fadeUp(f, L(0, 0.05), 12) }}>
            <div style={{ fontSize: 40, fontWeight: 900, color: CASE[0], letterSpacing: 3, marginBottom: 4 }}>SIGNALS</div>
            {SUM_SIG.map((s, i) => (
              <div key={i} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, L(0, 0.15 + 0.2 * i), 10) }}>
                <span style={{ color: CASE[0] }}>● </span>{s}
              </div>
            ))}
          </div>
          <div style={{ flex: 1.1, ...fadeUp(f, L(1, 0.05), 12) }}>
            <div style={{ fontSize: 40, fontWeight: 900, color: CASE[1], letterSpacing: 3, marginBottom: 4 }}>STEPS</div>
            {STEPS.map((s, i) => (
              <div key={i} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, L(1, 0.12 + 0.18 * i), 10) }}>
                <span style={{ color: CASE[1] }}>{i + 1}. </span>{s}
              </div>
            ))}
          </div>
          <div style={{ flex: 1.45, ...fadeUp(f, L(1, 0.6), 12) }}>
            <div style={{ fontSize: 40, fontWeight: 900, color: CASE[2], letterSpacing: 3, marginBottom: 4 }}>EXAMPLES</div>
            {SUM_EX.map((s, i) => (
              <div key={i} style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.25, marginBottom: 12, opacity: ease(f, L(1, 0.65 + 0.12 * i), 10) }}>
                <span style={{ color: CASE[2] }}>● </span>{s}
              </div>
            ))}
          </div>
        </div>
        <div style={{ marginTop: 30, display: 'inline-block', background: C.primarySoft, border: `5px solid ${C.primary}`, borderRadius: 24, padding: '2px 34px', fontSize: 56, fontWeight: 900, ...fadeUp(f, L(2, 0.1), 12) }}>Every item in exactly one case</div>
        <div style={{ marginTop: 26, fontSize: 56, fontWeight: 900, color: C.ink, ...fadeUp(f, L(3, 0.0), 12) }}>Break one big count into small ones you can trust.</div>
      </div>
      <SignOff start={L(3, 0.5)} text="Keep splitting!" />
    </>
  );
};

void [Fly, TimeChip, SplitLines, DemoGrid, Stage, pop, Mk, Tag, GreenPill];
