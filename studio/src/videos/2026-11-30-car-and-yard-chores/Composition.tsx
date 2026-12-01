import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-car-and-yard-chores';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- cast ----------
type Who = 'A' | 'B' | 'C';
const ANN = C.primary;
const BO = C.violet;
const CY = '#f5a524';
const WHO: Record<Who, { n: string; c: string }> = { A: { n: 'Ann', c: ANN }, B: { n: 'Bo', c: BO }, C: { n: 'Cy', c: CY } };
const GREY = '#b9bfcc';

const SvgText: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; opacity?: number; weight?: number; children: React.ReactNode }> = ({
  x, y, size = 44, color = C.ink, anchor = 'middle', opacity = 1, weight = 900, children,
}) =>
  opacity <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central">
      {children}
    </text>
  );

/** Name tag: coloured disc with the initial. */
const Tag: React.FC<{ x: number; y: number; who: Who; r?: number; opacity?: number }> = ({ x, y, who, r = 40, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      <circle cx={x} cy={y} r={r} fill={WHO[who].c} />
      <SvgText x={x} y={y + 2} size={r * 1.15} color="#fff">{who}</SvgText>
    </g>
  );

const CarIcon: React.FC<{ x: number; y: number; s?: number; color?: string; hole?: string; opacity?: number }> = ({ x, y, s = 1, color = C.blue, hole = '#fff', opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <path d="M-60 14 L-60 -6 Q-60 -14 -50 -16 L-34 -20 L-20 -42 Q-16 -46 -10 -46 L26 -46 Q32 -46 36 -40 L48 -20 L56 -16 Q62 -12 62 -4 L62 14 Z" fill={color} />
    <path d="M-12 -38 L24 -38 L35 -22 L-24 -22 Z" fill={hole} />
    <circle cx={-34} cy={16} r={15} fill="#555" stroke={hole === '#fff' ? C.bg : hole} strokeWidth={5} />
    <circle cx={36} cy={16} r={15} fill="#555" stroke={hole === '#fff' ? C.bg : hole} strokeWidth={5} />
  </g>
);

const YardIcon: React.FC<{ x: number; y: number; s?: number; color?: string; leaf?: string; opacity?: number }> = ({ x, y, s = 1, color = '#8a6a4a', leaf = ANN, opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <g stroke={color} strokeWidth={8} strokeLinecap="round" fill="none">
      <line x1={-18} y1={-52} x2={-18} y2={8} />
      <line x1={-48} y1={8} x2={12} y2={8} />
      <line x1={-48} y1={8} x2={-48} y2={36} />
      <line x1={-33} y1={8} x2={-33} y2={36} />
      <line x1={-18} y1={8} x2={-18} y2={36} />
      <line x1={-3} y1={8} x2={-3} y2={36} />
      <line x1={12} y1={8} x2={12} y2={36} />
    </g>
    <path d="M26 36 Q34 4 66 10 Q62 42 26 36 Z" fill={leaf} />
    <path d="M30 34 L56 16" stroke="#fff" strokeWidth={3} fill="none" opacity={0.7} />
  </g>
);

// ---------- Gantt timeline ----------
const GX = 780;
const PXM = 17; // px per minute
const gx = (t: number) => GX + PXM * t;
const ROWY = { ann: 280, boCar: 380, cy: 520, boYard: 620 };
const BH = 70;
type RowK = keyof typeof ROWY;
const ROWWHO: Record<RowK, Who> = { ann: 'A', boCar: 'B', cy: 'C', boYard: 'B' };

type TickSpec = { t: number; label?: string; color?: string; opacity?: number };

const Lanes: React.FC<{ ticks: TickSpec[]; finish?: number; finishOpacity?: number; opacity?: number }> = ({ ticks, finish, finishOpacity = 1, opacity = 1 }) => (
  <g opacity={opacity}>
    <rect x={GX - 14} y={260} width={60 * PXM + 28} height={200} rx={24} fill={C.card} stroke={C.line} strokeWidth={3} />
    <rect x={GX - 14} y={500} width={60 * PXM + 28} height={200} rx={24} fill={C.card} stroke={C.line} strokeWidth={3} />
    <CarIcon x={735} y={360} s={0.5} />
    <YardIcon x={735} y={606} s={0.5} />
    <line x1={gx(0)} y1={722} x2={gx(60)} y2={722} stroke={C.muted} strokeWidth={4} />
    {ticks.map((k) => (
      <g key={k.t} opacity={k.opacity ?? 1}>
        <line x1={gx(k.t)} y1={714} x2={gx(k.t)} y2={730} stroke={k.color ?? C.muted} strokeWidth={4} />
        <SvgText x={gx(k.t)} y={760} size={48} color={k.color ?? C.muted}>{k.label ?? String(k.t)}</SvgText>
      </g>
    ))}
    <SvgText x={gx(60) + 48} y={760} size={34} color={C.muted} anchor="start">min</SvgText>
    {finish !== undefined && finishOpacity > 0 && (
      <g opacity={finishOpacity}>
        <line x1={gx(finish)} y1={246} x2={gx(finish)} y2={730} stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" />
        <SvgText x={gx(finish)} y={228} size={36} color={C.ink}>finish</SvgText>
      </g>
    )}
  </g>
);

const Bar: React.FC<{ row: RowK; t0: number; t1: number; p?: number; opacity?: number; label?: string; ghost?: boolean; color?: string; tag?: boolean; y?: number }> = ({
  row, t0, t1, p = 1, opacity = 1, label, ghost = false, color, tag = true, y,
}) => {
  if (p <= 0 || opacity <= 0) return null;
  const col = color ?? WHO[ROWWHO[row]].c;
  const full = (t1 - t0) * PXM;
  const x = gx(t0);
  const yy = y ?? ROWY[row];
  const showLabel = p > 0.85;
  return (
    <g opacity={opacity}>
      {ghost ? (
        <rect x={x} y={yy} width={full * p} height={BH} rx={14} fill={col} fillOpacity={0.12} stroke={col} strokeWidth={4} strokeDasharray="12 8" />
      ) : (
        <rect x={x} y={yy} width={full * p} height={BH} rx={14} fill={col} />
      )}
      {tag && !ghost && full * p > 120 && (
        <g opacity={showLabel ? 1 : 0}>
          <circle cx={x + 36} cy={yy + BH / 2} r={25} fill="#fff" />
          <SvgText x={x + 36} y={yy + BH / 2 + 2} size={30} color={col}>{ROWWHO[row]}</SvgText>
        </g>
      )}
      {label && showLabel && (
        <SvgText x={x + full / 2 + (tag && !ghost ? 24 : 0)} y={yy + BH / 2 + 2} size={48} color={ghost ? col : '#fff'}>{label}</SvgText>
      )}
    </g>
  );
};

/** A bar that moves/stretches between two row slots (the "×2" / "×3" stretch). */
const MoveBar: React.FC<{ from: { row: RowK; t0: number; t1: number }; to: { row: RowK; t0: number; t1: number }; p: number; color: string; labels: [string, string, string] }> = ({ from, to, p, color, labels }) => {
  if (p < 0) return null;
  const m = (a: number, b: number) => a + (b - a) * p;
  const x0 = gx(m(from.t0, to.t0));
  const x1 = gx(m(from.t1, to.t1));
  const y = m(ROWY[from.row], ROWY[to.row]);
  const solid = p >= 1;
  const lab = p < 0.05 ? labels[0] : p < 1 ? labels[1] : labels[2];
  return (
    <g>
      <rect x={x0} y={y} width={x1 - x0} height={BH} rx={14} fill={color} fillOpacity={solid ? 1 : 0.18} stroke={color} strokeWidth={4} strokeDasharray={solid ? undefined : '12 8'} />
      <SvgText x={(x0 + x1) / 2} y={y + BH / 2 + 2} size={48} color={solid ? '#fff' : color}>{lab}</SvgText>
    </g>
  );
};

// ---------- meters ----------
type Seg = { f: number; color: string };
const Meter: React.FC<{ x: number; y: number; w?: number; kind: 'car' | 'yard'; segs: Seg[]; over?: number; miss?: boolean; opacity?: number; label?: string }> = ({
  x, y, w = 560, kind, segs, over = 0, miss = false, opacity = 1, label,
}) => {
  if (opacity <= 0) return null;
  let acc = 0;
  const total = segs.reduce((a, s) => a + s.f, 0);
  return (
    <g opacity={opacity}>
      {kind === 'car' ? <CarIcon x={x - 52} y={y + 22} s={0.42} /> : <YardIcon x={x - 52} y={y + 18} s={0.42} />}
      <rect x={x} y={y} width={w} height={44} rx={12} fill="#e6e9f1" />
      {miss && total < 1 && <rect x={x + total * w} y={y} width={(1 - total) * w} height={44} rx={12} fill={C.red} fillOpacity={0.14} stroke={C.red} strokeWidth={3} strokeDasharray="10 7" />}
      {segs.map((s, i) => {
        const x0 = x + acc * w;
        acc += s.f;
        return s.f > 0 ? <rect key={i} x={x0} y={y} width={s.f * w} height={44} fill={s.color} rx={i === 0 ? 12 : 0} /> : null;
      })}
      {over > 0 && <rect x={x + w + 6} y={y} width={over * w} height={44} rx={10} fill={GREY} />}
      {label && <SvgText x={x + w + (over > 0 ? over * w + 20 : 16)} y={y + 24} size={40} color={C.muted} anchor="start">{label}</SvgText>}
    </g>
  );
};

// ---------- DOM helpers ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, size = 54, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const AnswerBox: React.FC<{ x: number; y: number; start: number; chime: number; text: string }> = ({ x, y, start, chime, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 30, padding: '10px 44px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {text}
        </div>
      )}
    </>
  );
};

const RedPill: React.FC<{ x: number; y: number; opacity: number; children: React.ReactNode }> = ({ x, y, opacity, children }) =>
  opacity <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, background: C.red, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 52, fontWeight: 900, opacity }}>{children}</div>
  );

const Cross: React.FC<{ x: number; y: number; size?: number; opacity: number }> = ({ x, y, size = 46, opacity }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity} stroke={C.red} strokeWidth={12} strokeLinecap="round">
      <line x1={x - size / 2} y1={y - size / 2} x2={x + size / 2} y2={y + size / 2} />
      <line x1={x + size / 2} y1={y - size / 2} x2={x - size / 2} y2={y + size / 2} />
    </g>
  );

const CheckMark: React.FC<{ x: number; y: number; opacity: number }> = ({ x, y, opacity }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      <circle cx={x} cy={y} r={30} fill={C.green} />
      <path d={`M${x - 14} ${y + 1} L${x - 4} ${y + 12} L${x + 15} ${y - 10}`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

const DoubleArrow: React.FC<{ x1: number; x2: number; y: number; color?: string; both?: boolean; opacity?: number }> = ({ x1, x2, y, color = C.ink, both = false, opacity = 1 }) => (
  <g opacity={opacity} stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none">
    <line x1={x1} y1={y} x2={x2} y2={y} />
    <path d={`M${x2 - 16} ${y - 14} L${x2} ${y} L${x2 - 16} ${y + 14}`} />
    {both && <path d={`M${x1 + 16} ${y - 14} L${x1} ${y} L${x1 + 16} ${y + 14}`} />}
  </g>
);

// ---------- the chore table (left panel) ----------
const TBL = { carX: 430, yardX: 610, hdrY: 252, rows: [330, 470, 610] as const };
const ChoreTable: React.FC<{ rowStart: [number, number, number]; hdrStart?: number; bo?: [string, string]; boNew?: [string, string]; boChanged?: number }> = ({ rowStart, hdrStart = 0, bo = ['2 h', '3 h'], boNew, boChanged = 0 }) => {
  const f = useCurrentFrame();
  const people: Who[] = ['A', 'B', 'C'];
  const cells: [string, string][] = [['1 h', '2 h'], bo, ['4 h', '1 h']];
  const shownBo: [string, string] = boNew && boChanged > 0.5 ? boNew : bo;
  cells[1] = shownBo;
  return (
    <Stage>
      <rect x={100} y={190} width={620} height={510} rx={30} fill={C.card} stroke={C.line} strokeWidth={3} opacity={ease(f, hdrStart, 10)} />
      <g opacity={ease(f, hdrStart, 12)}>
        <CarIcon x={TBL.carX} y={TBL.hdrY} s={0.62} />
        <YardIcon x={TBL.yardX} y={TBL.hdrY - 2} s={0.62} />
      </g>
      {people.map((w, i) => {
        const o = ease(f, rowStart[i], 12);
        const y = TBL.rows[i];
        const isBo = i === 1;
        return (
          <g key={w} opacity={o} transform={`translate(0 ${(1 - o) * 20})`}>
            <line x1={130} y1={y - 68} x2={690} y2={y - 68} stroke={C.line} strokeWidth={3} />
            <Tag x={170} y={y} who={w} r={42} />
            <SvgText x={228} y={y + 2} size={46} color={WHO[w].c} anchor="start">{WHO[w].n}</SvgText>
            {isBo && boChanged > 0 && (
              <>
                <rect x={TBL.carX - 70} y={y - 42} width={140} height={84} rx={20} fill={BO} fillOpacity={0.18 * boChanged} stroke={BO} strokeWidth={4} opacity={boChanged} />
                <rect x={TBL.yardX - 70} y={y - 42} width={140} height={84} rx={20} fill={BO} fillOpacity={0.18 * boChanged} stroke={BO} strokeWidth={4} opacity={boChanged} />
              </>
            )}
            <SvgText x={TBL.carX} y={y + 2} size={60} color={WHO[w].c}>{cells[i][0]}</SvgText>
            <SvgText x={TBL.yardX} y={y + 2} size={60} color={WHO[w].c}>{cells[i][1]}</SvgText>
          </g>
        );
      })}
    </Stage>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ys = [300, 470, 640];
  const ws: Who[] = ['A', 'B', 'C'];
  return (
    <>
      <Stage>
        <CarIcon x={330} y={330} s={2.4} />
        <YardIcon x={330} y={640} s={2.4} />
        {ws.map((w, i) => (
          <g key={w}>
            <Tag x={1450} y={ys[i]} who={w} r={56} />
            <SvgText x={1530} y={ys[i] + 2} size={58} color={WHO[w].c} anchor="start">{WHO[w].n}</SvgText>
            <g opacity={ease(f, at(scene, 0, 0.45 + i * 0.12), 12)}>
              <DoubleArrow x1={1370} x2={1010} y={ys[i]} color={C.muted} />
              <SvgText x={1190} y={ys[i] - 36} size={52} color={C.muted}>?</SvgText>
            </g>
          </g>
        ))}
      </Stage>
      <Text x={500} y={290} w={450} size={58} weight={900}>Wash the car</Text>
      <Text x={500} y={600} w={450} size={58} weight={900}>Rake the yard</Text>
    </>
  );
};

const CHOICES = ['40', '45', '48', '50', '60'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = at(scene, 4);
  const t5 = at(scene, 5);
  return (
    <>
      <div style={{ position: 'absolute', left: 760, top: 170, width: 1080, background: C.card, borderRadius: 32, padding: '34px 46px', fontSize: 41, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Ann, Bo and Cy must <Mark on={at(scene, 1, 0.5)}>wash a car and rake a yard</Mark>. Alone, Ann washes the car in 1 h, or rakes the yard in 2 h. Bo takes 2 h or 3 h. Cy takes 4 h or 1 h.{' '}
        <Mark on={t4 + 6}>Each friend can work on either job, and switch at any moment.</Mark>{' '}
        <Mark on={t5 + 6}>Friends on the same job work together</Mark>, each at their own speed. What is the{' '}
        <Mark on={at(scene, 6, 0.4)}>least number of minutes</Mark> needed to finish both jobs?
      </div>
      <ChoreTable rowStart={[at(scene, 2, 0.4), at(scene, 3, 0.1), at(scene, 3, 0.55)]} hdrStart={at(scene, 2, 0.1)} />
      <Choices x={760} y={690} items={CHOICES.map((c) => <span key={c}>{c}</span>)} start={(i) => at(scene, 7, 0.1 + i * 0.12)} />
      <Stage>
        {/* L4: switch icon */}
        <g opacity={ease(f, t4, 12)}>
          <rect x={100} y={730} width={250} height={72} rx={36} fill={BO} />
          <SvgText x={225} y={768} size={42} color="#fff">switch ↔</SvgText>
        </g>
        {/* L5: two tags on one lane, work together */}
        <g opacity={ease(f, t5, 12)}>
          <Tag x={395} y={766} who="A" r={32} />
          <Tag x={445} y={766} who="B" r={32} />
          <SvgText x={490} y={768} size={38} color={C.ink} anchor="start">work together</SvgText>
        </g>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m0 = ease(f, at(scene, 0, 0.35), 18);
  return (
    <>
      <ChoreTable rowStart={[0, 0, 0]} hdrStart={0} />
      <Stage>
        <rect x={TBL.carX - 60} y={206} width={(TBL.yardX - TBL.carX + 120) * m0} height={92} rx={20} fill={C.primarySoft} />
        <CarIcon x={TBL.carX} y={TBL.hdrY} s={0.62} />
        <YardIcon x={TBL.yardX} y={TBL.hdrY - 2} s={0.62} />
      </Stage>
      <Text x={800} y={220} w={1050} size={64} weight={800} style={fadeUp(f, at(scene, 0, 0.3))}>
        2 jobs, 3 friends, different speeds
      </Text>
      <div style={{ position: 'absolute', left: 800, top: 380, width: 1050, fontSize: 70, fontWeight: 800, lineHeight: 1.35, ...fadeUp(f, at(scene, 1, 0)) }}>
        Finish <Mark on={at(scene, 1, 0.25)}>BOTH</Mark> jobs in the <Mark on={at(scene, 1, 0.6)}>least minutes</Mark>
      </div>
      <Pill x={800} y={640} color={C.violet} style={{ fontSize: 46, ...fadeUp(f, at(scene, 1, 0.75)) }}>Goal: both done, as early as possible</Pill>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <ChoreTable rowStart={[0, 0, 0]} hdrStart={0} />
    <Text x={100} y={728} w={700} size={44} weight={800}>Least minutes for both jobs?</Text>
    <Countdown scene={scene} seconds={5} x={1400} y={520} tick={TICK} />
  </>
);

const WhoScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tL4 = at(scene, 4, 0);
  const tG = at(scene, 5, 0);
  const gOut = 1 - ease(f, tG, 10);
  const annOut = 1 - ease(f, tL4, 10);
  const bases = [250, 460, 670];
  const hours: [number, number][] = [[1, 2], [2, 3], [4, 1]];
  const ws: Who[] = ['A', 'B', 'C'];
  const starts = [at(scene, 1, 0.05), at(scene, 3, 0.05), at(scene, 2, 0.05)];
  const note = (x: number, y: number, txt: string, who: Who, s: number) => (
    <Text x={x} y={y} w={640} size={44} weight={800} color={WHO[who].c} style={{ ...fadeUp(f, s), opacity: (fadeUp(f, s).opacity as number) * annOut * gOut }}>{txt}</Text>
  );
  return (
    <>
      <Text x={900} y={150} w={900} size={46} weight={700} color={C.muted} style={{ opacity: ease(f, 0, 10) * annOut * gOut }}>Who is best at which job?</Text>
      <Stage>
        <g opacity={gOut}>
          {ws.map((w, i) => {
            const p = ease(f, starts[i], 16);
            return (
              <g key={w}>
                <Tag x={140} y={bases[i] + 63} who={w} r={48} />
                {[0, 1].map((k) => {
                  const len = hours[i][k] * 150;
                  const y = bases[i] + k * 70;
                  return (
                    <g key={k} opacity={p > 0 ? 1 : 0}>
                      <rect x={230} y={y} width={len * p} height={56} rx={14} fill={WHO[w].c} />
                      {p > 0.85 && (
                        <>
                          {k === 0 ? <CarIcon x={266} y={y + 30} s={0.42} color="#fff" hole={WHO[w].c} /> : <YardIcon x={266} y={y + 28} s={0.42} color="#fff" leaf="#fff" />}
                          <SvgText x={230 + len - 14} y={y + 30} size={42} color="#fff" anchor="end">{hours[i][k]} h</SvgText>
                        </>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}
          {/* L4: assignments */}
          <g opacity={ease(f, tL4, 12)}>
            <Tag x={1060} y={bases[0] + 63} who="A" r={40} />
            <DoubleArrow x1={1120} x2={1290} y={bases[0] + 63} />
            <CarIcon x={1370} y={bases[0] + 66} s={0.8} />
            <Tag x={1060} y={bases[1] + 63} who="B" r={40} />
            <DoubleArrow x1={1120} x2={1250} y={bases[1] + 63} />
            <CarIcon x={1320} y={bases[1] + 66} s={0.7} />
            <DoubleArrow x1={1390} x2={1500} y={bases[1] + 63} both />
            <YardIcon x={1580} y={bases[1] + 60} s={0.8} />
            <Tag x={1060} y={bases[2] + 63} who="C" r={40} />
            <DoubleArrow x1={1120} x2={1290} y={bases[2] + 63} />
            <YardIcon x={1370} y={bases[2] + 60} s={0.8} />
          </g>
        </g>
        {/* L5: the plain Gantt */}
        <Lanes ticks={[{ t: 0 }, { t: 60 }]} finish={60} opacity={ease(f, tG, 12)} />
        <Bar row="ann" t0={0} t1={60} p={ease(f, tG + 8, 24)} label="1 h" />
        <Bar row="cy" t0={0} t1={60} p={ease(f, tG + 8, 24)} label="1 h" />
      </Stage>
      {note(420, 262, 'washing: 2× faster', 'A', at(scene, 1, 0.45))}
      {note(740, 478, 'a bit better at washing', 'B', at(scene, 3, 0.5))}
      {note(870, 690, 'raking: 4× faster', 'C', at(scene, 2, 0.5))}
      <Text x={100} y={330} w={620} size={56} weight={900} style={fadeUp(f, at(scene, 5, 0.5))}>Without Bo:</Text>
      <Eq x={100} y={410} tex="60\text{ min}" start={at(scene, 5, 0.6)} size={72} color={C.ink} />
    </>
  );
};

const Test48: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = 48;
  const t1 = at(scene, 1, 0.1);
  const t2 = at(scene, 2, 0.1);
  const t3 = at(scene, 3, 0.1);
  const t4 = at(scene, 4, 0.1);
  const p2 = ease(f, t2 + 8, 30);
  const p3 = ease(f, t3 + 8, 36);
  const red = ease(f, t4 + 20, 10);
  return (
    <>
      <Stage>
        <Lanes ticks={[{ t: 0 }, { t: 48 }, { t: 60 }]} finish={T} finishOpacity={ease(f, at(scene, 0, 0.55), 10)} />
        {/* Ann: 0-48 solid, ghost 48-60 */}
        <Bar row="ann" t0={0} t1={T} p={ease(f, t1, 22)} label="Ann" tag />
        <Bar row="ann" t0={T} t1={60} ghost p={ease(f, t1 + 22, 10)} label="12 min" />
        {/* Cy: same */}
        <Bar row="cy" t0={0} t1={T} p={ease(f, t3, 22)} />
        <Bar row="cy" t0={T} t1={60} ghost p={ease(f, t3 + 22, 10) * (1 - (p3 > 0 ? 1 : 0))} label="12 min" />
        {/* the ghosts stretch into Bo's rows */}
        {p2 > 0 && <MoveBar from={{ row: 'ann', t0: T, t1: 60 }} to={{ row: 'boCar', t0: 0, t1: 24 }} p={p2} color={BO} labels={['12 min', '×2', '24']} />}
        {p3 > 0 && <MoveBar from={{ row: 'cy', t0: T, t1: 60 }} to={{ row: 'boYard', t0: 24, t1: 60 }} p={p3} color={BO} labels={['12 min', '×3', '36']} />}
        {/* part of Bo's yard bar past the 48 line turns red */}
        {red > 0 && (
          <g opacity={red}>
            <rect x={gx(T)} y={ROWY.boYard} width={12 * PXM} height={BH} rx={10} fill={C.red} />
          </g>
        )}
        <Cross x={gx(54)} y={ROWY.boYard - 34} opacity={red} />
      </Stage>
      <Pill x={100} y={200} color={C.violet} style={fadeUp(f, at(scene, 0, 0.5))}>Try 48 minutes</Pill>
      <Eq x={100} y={296} tex={`\\text{car left: } 12\\text{ min}`} start={t1 + 10} size={50} />
      <Eq x={100} y={386} tex={`12\\times 2=24`} start={t2} size={60} color={BO} />
      <Eq x={100} y={476} tex={`12\\times 3=36`} start={t3} size={60} color={BO} />
      <Eq x={100} y={576} tex={`24+36=60>48`} start={t4} size={54} color={C.red} />
      <Text x={100} y={664} w={620} size={56} weight={900} color={C.red} style={fadeUp(f, t4 + 18)}>Too slow!</Text>
    </>
  );
};

/** Work done on each job by minute t in the 50-minute plan. */
const carSegs = (t: number): Seg[] => [
  { f: t / 60, color: ANN },
  { f: Math.min(t, 20) / 120, color: BO },
];
const yardSegs = (t: number): Seg[] => [
  { f: t / 60, color: CY },
  { f: Math.max(0, t - 20) / 180, color: BO },
];

const Test50: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = 50;
  const tL1 = at(scene, 1, 0.05);
  const tL2 = at(scene, 2, 0.05);
  const tL4a = at(scene, 4, 0.05);
  const tL4b = at(scene, 4, 0.95);
  const sweep = ease(f, tL4a, tL4b - tL4a);
  const inSweep = f >= tL4a;
  const ph = T * sweep;
  const pw1 = ease(f, tL1, 20);
  const pw2 = ease(f, tL1 + 14, 28);
  const mFull = ease(f, tL2 + 6, 20);
  // meters: full after L2, then the sweep refills them
  const mt = inSweep ? ph : T * mFull;
  const yTag = ph < 20 ? ROWY.boCar : ph > 20.8 ? ROWY.boYard : ROWY.boCar + ((ph - 20) / 0.8) * (ROWY.boYard - ROWY.boCar);
  return (
    <>
      <Stage>
        <Lanes ticks={[{ t: 0 }, { t: 20, opacity: ease(f, tL1 + 12, 10) }, { t: 50 }, { t: 60 }]} finish={T} />
        <Bar row="ann" t0={0} t1={50} p={ease(f, 0, 20)} label="Ann" />
        <Bar row="cy" t0={0} t1={50} p={ease(f, 6, 20)} />
        <Bar row="ann" t0={50} t1={60} ghost p={ease(f, 0, 14)} label="10 min" />
        <Bar row="cy" t0={50} t1={60} ghost p={ease(f, 6, 14)} label="10 min" />
        <Bar row="boCar" t0={0} t1={20} p={pw1} label="20" />
        <Bar row="boYard" t0={20} t1={50} p={pw2} label="30" />
        {ease(f, tL2 + 4, 10) > 0 && <rect x={gx(T) - 6} y={ROWY.boYard - 6} width={12} height={BH + 12} rx={6} fill="none" stroke={C.green} strokeWidth={5} opacity={ease(f, tL2 + 4, 10)} />}
        {/* L4: playhead + Bo's tag */}
        {inSweep && (
          <g opacity={ease(f, tL4a, 6)}>
            <line x1={gx(ph)} y1={250} x2={gx(ph)} y2={730} stroke={C.ink} strokeWidth={4} />
            <Tag x={gx(ph)} y={yTag + BH / 2} who="B" r={30} />
          </g>
        )}
        {/* left panel */}
        <CheckMark x={134} y={322} opacity={ease(f, tL2, 10)} />
        <Meter x={150} y={390} w={520} kind="car" segs={carSegs(mt)} opacity={ease(f, tL2, 10)} />
        <Meter x={150} y={470} w={520} kind="yard" segs={yardSegs(mt)} opacity={ease(f, tL2, 10)} />
      </Stage>
      <Eq x={100} y={196} tex="20+30=50" start={tL1 + 10} size={66} />
      <Text x={190} y={298} w={520} size={44} weight={900} color={C.green} style={fadeUp(f, tL2)}>Bo fits exactly!</Text>
      <Text x={100} y={548} w={620} size={42} weight={800} color={C.ink} style={fadeUp(f, at(scene, 3, 0.1))}>
        T smaller → more work left, less time for Bo
      </Text>
      <AnswerBox x={100} y={690} start={at(scene, 5, 0.25)} chime={at(scene, 5, 0.8)} text="50 minutes · D" />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 200;
  const k = 8.2;
  const mx = (t: number) => x0 + k * t;
  const ry = { ann: 270, boCar: 360, cy: 470, boYard: 560 };
  const h = 64;
  const rows = [
    { who: 'A' as Who, tex: `\\text{Ann left: }60-T`, s: at(scene, 1, 0.45) },
    { who: 'B' as Who, tex: `\\text{Bo, car: }2(60-T)`, s: at(scene, 2, 0.45) },
    { who: 'C' as Who, tex: `\\text{Cy left: }60-T`, s: at(scene, 3, 0.2) },
    { who: 'B' as Who, tex: `\\text{Bo, yard: }3(60-T)`, s: at(scene, 3, 0.65) },
  ];
  const T = 50;
  const bar = (t0: number, t1: number, y: number, color: string, p: number, label?: string, ghost = false) =>
    p <= 0 ? null : (
      <g>
        {ghost ? (
          <rect x={mx(t0)} y={y} width={(t1 - t0) * k * p} height={h} rx={12} fill={color} fillOpacity={0.12} stroke={color} strokeWidth={4} strokeDasharray="10 7" />
        ) : (
          <rect x={mx(t0)} y={y} width={(t1 - t0) * k * p} height={h} rx={12} fill={color} />
        )}
        {label && p > 0.9 && !ghost && ((t1 - t0) * k < 215
          ? <SvgText x={mx(t1) + 14} y={y + h / 2 + 2} size={48} color={color} anchor="start">{label}</SvgText>
          : <SvgText x={mx((t0 + t1) / 2)} y={y + h / 2 + 2} size={48} color="#fff">{label}</SvgText>)}
        {label && p > 0.9 && ghost && <SvgText x={mx(t1) + 12} y={y + h / 2 + 2} size={48} color={color} anchor="start">{label}</SvgText>}
      </g>
    );
  const p0 = ease(f, 0, 20);
  return (
    <>
      <Stage>
        <g opacity={p0}>
          <Tag x={140} y={ry.ann + h / 2} who="A" r={28} />
          <Tag x={140} y={ry.boCar + h / 2} who="B" r={28} />
          <Tag x={140} y={ry.cy + h / 2} who="C" r={28} />
          <Tag x={140} y={ry.boYard + h / 2} who="B" r={28} />
        </g>
        {bar(0, T, ry.ann, ANN, ease(f, 4, 20))}
        {bar(0, T, ry.cy, CY, ease(f, 4, 20))}
        {bar(T, 60, ry.ann, ANN, ease(f, at(scene, 1, 0.1), 14), '60−T', true)}
        {bar(0, 20, ry.boCar, BO, ease(f, at(scene, 2, 0.4), 22), '2(60−T)')}
        {bar(T, 60, ry.cy, CY, ease(f, at(scene, 3, 0.1), 14), '60−T', true)}
        {bar(20, T, ry.boYard, BO, ease(f, at(scene, 3, 0.6), 22), '3(60−T)')}
        <line x1={x0} y1={655} x2={mx(60)} y2={655} stroke={C.muted} strokeWidth={4} />
        <g>
          <line x1={x0} y1={647} x2={x0} y2={663} stroke={C.muted} strokeWidth={4} />
          <SvgText x={x0} y={692} size={48} color={C.muted}>0</SvgText>
          <line x1={mx(60)} y1={647} x2={mx(60)} y2={663} stroke={C.muted} strokeWidth={4} />
          <SvgText x={mx(60)} y={692} size={48} color={C.muted}>60</SvgText>
        </g>
        <g opacity={p0}>
          <line x1={mx(T)} y1={236} x2={mx(T)} y2={663} stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" />
          <SvgText x={mx(T)} y={218} size={44} color={C.ink}>T</SvgText>
        </g>
        {/* L4: Bo's two parts together make T */}
        <g opacity={ease(f, at(scene, 4, 0.3), 12)}>
          <path d={`M${mx(0)} ${ry.boYard + h + 14} L${mx(0)} ${ry.boYard + h + 28} L${mx(T)} ${ry.boYard + h + 28} L${mx(T)} ${ry.boYard + h + 14}`} stroke={BO} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <Pill x={100} y={742} color={C.violet} style={{ fontSize: 38, ...fadeUp(f, at(scene, 7, 0.25)) }}>No choices? Messy numbers? → equation</Pill>
      {/* right: equations */}
      <Stage>
        {rows.map((r, i) => <Tag key={i} x={910} y={190 + 82 * i + 36} who={r.who} r={26} opacity={ease(f, r.s, 10)} />)}
      </Stage>
      {rows.map((r, i) => <Eq key={i} x={960} y={190 + 82 * i} tex={r.tex} start={r.s} size={54} color={WHO[r.who].c} />)}
      <Eq x={930} y={190 + 82 * 4} tex={`2(60-T)+3(60-T)=T`} start={at(scene, 4, 0.3)} size={56} />
      <Eq x={930} y={190 + 82 * 5} tex={`5(60-T)=T`} start={at(scene, 5, 0.1)} size={56} />
      <Eq x={930} y={190 + 82 * 6} tex={`300-5T=T`} start={at(scene, 5, 0.6)} size={56} />
      <Eq x={950} y={190 + 82 * 7} tex={`6T=300\\;\\Rightarrow\\;T=50`} start={at(scene, 6, 0.1)} size={58} />
      <div style={{ position: 'absolute', left: 930, top: 190 + 82 * 7 - 8, width: 720, height: 86, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, at(scene, 6, 0.55), 12) }} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sE = at(scene, 0, 0);
  const sC = at(scene, 2, 0);
  const sA = at(scene, 6, 0);
  const sB = at(scene, 8, 0);
  const sX = at(scene, 9, 0);
  const vis = (from: number, to: number) => ease(f, from, 10) * (1 - ease(f, to, 8));
  const vE = vis(sE, sC);
  const vC = vis(sC, sA);
  const vA = vis(sA, sB);
  const vB = vis(sB, sX);
  const vX = ease(f, sX, 10);
  const termS = [at(scene, 3, 0.2), at(scene, 3, 0.45), at(scene, 3, 0.65)];
  return (
    <>
      <RedPill x={100} y={190} opacity={vE}>Choice E: 60</RedPill>
      <RedPill x={100} y={190} opacity={vC}>Choice C: 48</RedPill>
      <RedPill x={100} y={190} opacity={vA}>Choice A: 40</RedPill>
      <RedPill x={100} y={190} opacity={vB}>Choice B: 45</RedPill>

      {/* E */}
      <Stage>
        <g opacity={vE}>
          <Lanes ticks={[{ t: 0 }, { t: 40 }, { t: 60 }]} finish={60} />
          <Bar row="ann" t0={0} t1={40} p={ease(f, sE + 6, 22)} />
          <Bar row="boCar" t0={0} t1={40} p={ease(f, sE + 12, 22)} />
          <Bar row="cy" t0={0} t1={60} p={ease(f, sE + 18, 30)} />
          <SvgText x={gx(40)} y={481} size={34} color={C.muted} opacity={ease(f, sE + 40, 10)}>car done</SvgText>
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 100, top: 300, width: 600, border: `5px solid ${C.red}`, background: C.card, borderRadius: 24, padding: '20px 28px', fontSize: 44, fontWeight: 900, color: C.red, opacity: vE * ease(f, at(scene, 1, 0.1), 12) }}>
        every fixed plan ≥ 60 min
      </div>

      {/* C */}
      <Text x={100} y={292} w={850} size={44} weight={800} color={C.ink} style={{ opacity: vC * ease(f, sC + 8, 10) }}>add up everyone&apos;s faster speed</Text>
      <div style={{ position: 'absolute', left: 100, top: 360, display: 'flex', alignItems: 'flex-start', gap: 26, opacity: vC }}>
        {[
          { t: '1', w: 'A' as Who, lab: 'washing', s: termS[0] },
          { t: '\\dfrac12', w: 'B' as Who, lab: 'washing', s: termS[1] },
          { t: '1', w: 'C' as Who, lab: 'raking', s: termS[2] },
        ].map((p, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 26, ...fadeUp(f, p.s) }}>
            {i > 0 && <Tex tex="+" size={64} />}
            <div style={{ textAlign: 'center', minWidth: 130 }}>
              <Tex tex={p.t} size={78} color={WHO[p.w].c} />
              <div style={{ fontSize: 40, fontWeight: 800, color: WHO[p.w].c }}>{WHO[p.w].n}</div>
              <div style={{ fontSize: 38, fontWeight: 800, color: C.muted }}>{p.lab}</div>
            </div>
          </div>
        ))}
        <div style={{ ...fadeUp(f, at(scene, 3, 0.8)), display: 'flex', alignItems: 'flex-start', gap: 18 }}>
          <Tex tex="=\dfrac52" size={78} />
          <div style={{ fontSize: 38, fontWeight: 800, color: C.muted, marginTop: 14 }}>jobs<br />per hour</div>
        </div>
      </div>
      <Eq x={100} y={650} tex="2\div\dfrac{5}{2}\text{ h}=48\text{ min}" start={at(scene, 4, 0.2)} size={58} opacity={vC} />
      <Stage>
        <Meter x={1150} y={330} w={560} kind="car" segs={[{ f: 0.8 * ease(f, at(scene, 5, 0.1), 20), color: ANN }, { f: 0.2 * ease(f, at(scene, 5, 0.1), 20), color: BO }]} over={0.2 * ease(f, at(scene, 5, 0.3), 14)} opacity={vC * ease(f, at(scene, 5, 0.05), 10)} />
        <Meter x={1150} y={520} w={560} kind="yard" segs={[{ f: 0.8 * ease(f, at(scene, 5, 0.1), 20), color: CY }]} miss opacity={vC * ease(f, at(scene, 5, 0.05), 10)} />
        <SvgText x={1840} y={430} size={40} color={C.muted} anchor="end" opacity={vC * ease(f, at(scene, 5, 0.4), 12)}>wasted washing</SvgText>
        <SvgText x={1840} y={620} size={40} color={C.red} anchor="end" opacity={vC * ease(f, at(scene, 5, 0.6), 12)}>yard not done</SvgText>
      </Stage>

      {/* A */}
      <Stage>
        <g opacity={vA}>
          <Lanes ticks={[{ t: 0 }, { t: 40 }, { t: 60 }]} finish={40} />
          <Bar row="ann" t0={0} t1={40} p={ease(f, sA + 8, 22)} />
          <Bar row="boCar" t0={0} t1={40} p={ease(f, sA + 14, 22)} />
          <Bar row="cy" t0={0} t1={40} p={ease(f, at(scene, 7, 0.1), 22)} />
          <Meter x={150} y={300} w={520} kind="car" segs={[{ f: 2 / 3 * ease(f, sA + 20, 24), color: ANN }, { f: 1 / 3 * ease(f, sA + 20, 24), color: BO }]} opacity={ease(f, sA + 10, 10)} />
          <Meter x={150} y={390} w={520} kind="yard" segs={[{ f: 2 / 3 * ease(f, at(scene, 7, 0.1), 24), color: CY }]} miss opacity={ease(f, at(scene, 7, 0.05), 10)} />
        </g>
      </Stage>
      <Text x={100} y={480} w={620} size={56} weight={900} color={C.red} style={{ opacity: vA * ease(f, at(scene, 7, 0.5), 12) }}>
        yard: not done ✗
      </Text>

      {/* B */}
      <div style={{ opacity: vB }}>
        <Text x={100} y={270} w={800} size={40} weight={700} color={C.muted} style={fadeUp(f, sB + 4)}>work left per job: 60 − 45 = 15 min</Text>
        <Eq x={100} y={340} tex="2\cdot15+3\cdot15" start={at(scene, 8, 0.3)} size={64} />
        <Eq x={100} y={440} tex="=30+45=75>45" start={at(scene, 8, 0.55)} size={64} color={C.red} />
      </div>
      <Stage><Cross x={870} y={480} opacity={vB * ease(f, at(scene, 8, 0.75), 10)} /></Stage>
      <Text x={950} y={450} w={900} size={64} weight={900} color={C.red} style={{ opacity: vB * ease(f, at(scene, 8, 0.8), 12) }}>
        Bo has only 45
      </Text>

      {/* Ann switches instead */}
      <div style={{ opacity: vX }}>
        <Text x={100} y={240} w={900} size={64} weight={900} style={fadeUp(f, sX + 4)}>Why is Bo the helper?</Text>
        <Text x={100} y={340} w={1100} size={56} weight={800} color={ANN} style={fadeUp(f, sX + 14)}>If Ann switches instead:</Text>
        <Text x={100} y={430} w={1400} size={72} weight={900} color={C.red} style={fadeUp(f, sX + 30)}>best ≈ 51.4 min &gt; 50</Text>
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ch = ease(f, at(scene, 1, 0.05), 14);
  return (
    <>
      <ChoreTable rowStart={[0, 0, 0]} hdrStart={0} bo={['2 h', '3 h']} boNew={['4 h', '5 h']} boChanged={ch} />
      <Text x={800} y={230} w={1050} size={64} weight={800} style={fadeUp(f, at(scene, 0, 0.3))}>Same chores. Same Ann and Cy.</Text>
      <Text x={800} y={350} w={1050} size={64} weight={900} color={BO} style={fadeUp(f, at(scene, 1, 0.05))}>Bo is slower now:</Text>
      <Text x={800} y={450} w={1050} size={64} weight={900} color={BO} style={fadeUp(f, at(scene, 1, 0.25))}>car 4 h, yard 5 h</Text>
      <Pill x={800} y={600} color={C.violet} style={{ fontSize: 46, ...fadeUp(f, at(scene, 1, 0.7)) }}>Least minutes now?</Pill>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <ChoreTable rowStart={[0, 0, 0]} hdrStart={0} bo={['4 h', '5 h']} boChanged={0} />
    <Stage>
      <rect x={TBL.carX - 70} y={TBL.rows[1] - 42} width={140} height={84} rx={20} fill={BO} fillOpacity={0.18} stroke={BO} strokeWidth={4} />
      <rect x={TBL.yardX - 70} y={TBL.rows[1] - 42} width={140} height={84} rx={20} fill={BO} fillOpacity={0.18} stroke={BO} strokeWidth={4} />
      <SvgText x={TBL.carX} y={TBL.rows[1] + 2} size={60} color={BO}>4 h</SvgText>
      <SvgText x={TBL.yardX} y={TBL.rows[1] + 2} size={60} color={BO}>5 h</SvgText>
    </Stage>
    <Text x={100} y={728} w={700} size={44} weight={800}>Least minutes now?</Text>
    <Countdown scene={scene} seconds={5} x={1400} y={520} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tL3 = at(scene, 3, 0);
  const pg = ease(f, tL3 + 4, 26);
  const arr0 = ease(f, 0, 12) * (1 - ease(f, at(scene, 1, 0), 10));
  const bases = [230, 360, 490];
  return (
    <>
      <Stage>
        {/* L0: the same arrows */}
        <g opacity={arr0}>
          <Tag x={150} y={bases[0] + 50} who="A" r={40} />
          <DoubleArrow x1={210} x2={330} y={bases[0] + 50} />
          <CarIcon x={420} y={bases[0] + 54} s={0.8} />
          <Tag x={150} y={bases[1] + 50} who="B" r={40} />
          <DoubleArrow x1={210} x2={280} y={bases[1] + 50} />
          <CarIcon x={330} y={bases[1] + 54} s={0.6} />
          <DoubleArrow x1={385} x2={440} y={bases[1] + 50} both />
          <YardIcon x={500} y={bases[1] + 50} s={0.65} />
          <Tag x={150} y={bases[2] + 50} who="C" r={40} />
          <DoubleArrow x1={210} x2={330} y={bases[2] + 50} />
          <YardIcon x={420} y={bases[2] + 48} s={0.8} />
          <SvgText x={150} y={bases[2] + 160} size={44} color={BO} anchor="start">Bo is the helper</SvgText>
        </g>
        {/* L3: the Gantt */}
        <Lanes ticks={[{ t: 0 }, { t: 24 }, { t: 54 }, { t: 60 }]} finish={54} opacity={ease(f, tL3, 12)} finishOpacity={ease(f, tL3, 12)} />
        <Bar row="ann" t0={0} t1={54} p={pg} />
        <Bar row="cy" t0={0} t1={54} p={pg} />
        <Bar row="boCar" t0={0} t1={24} p={ease(f, tL3 + 14, 20)} label="24" />
        <Bar row="boYard" t0={24} t1={54} p={ease(f, tL3 + 24, 24)} label="30" />
      </Stage>
      <Eq x={100} y={210} tex={`\\text{Bo, car: }4(60-T)`} start={at(scene, 1, 0.2)} size={54} color={BO} />
      <Eq x={100} y={300} tex={`\\text{Bo, yard: }5(60-T)`} start={at(scene, 1, 0.55)} size={54} color={BO} />
      <Eq x={100} y={395} tex={`9(60-T)=T`} start={at(scene, 2, 0.2)} size={58} />
      <Eq x={100} y={485} tex={`540-9T=T`} start={at(scene, 2, 0.4)} size={58} />
      <Eq x={100} y={570} tex={`540=10T`} start={at(scene, 2, 0.7)} size={58} />
      <AnswerBox x={100} y={670} start={at(scene, 3, 0.15)} chime={at(scene, 3, 0.29)} text="T = 54 min" />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards = [
    { t: 'Put each star on the job they do best, compared with their other job', who: ['A', 'C'] as Who[] },
    { t: 'Let one helper switch, and make both jobs finish together', who: ['B'] as Who[] },
    { t: 'A job that ends early means its workers could have helped the other', who: ['A', 'B', 'C'] as Who[] },
  ];
  return (
    <>
      {cards.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: 100 + i * 600, top: 230, width: 540, height: 460, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', padding: '34px 36px', ...fadeUp(f, at(scene, i, 0.05)) }}>
          <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
            <svg width={c.who.length * 84} height={80} viewBox={`0 0 ${c.who.length * 84} 80`}>
              {c.who.map((w, j) => <Tag key={w} x={40 + j * 84} y={40} who={w} r={36} />)}
            </svg>
          </div>
          <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.3 }}>{c.t}</div>
        </div>
      ))}
      <SignOff start={at(scene, 3, 0.1)} text="I'll see you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-who': WhoScene,
  'sol1-test48': Test48,
  'sol1-test50': Test50,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the chore table, no answer, no choices.
export const Thumb: React.FC = () => {
  const ws: Who[] = ['A', 'B', 'C'];
  const cells = [['1 h', '2 h'], ['2 h', '3 h'], ['4 h', '1 h']];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="x">It&apos;s <span style={{ color: C.red }}>48</span>?</span>]}>
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        <rect x={0} y={0} width={660} height={640} rx={40} fill={C.card} stroke={C.line} strokeWidth={4} />
        <CarIcon x={380} y={86} s={1.0} />
        <YardIcon x={560} y={84} s={1.0} />
        {ws.map((w, i) => {
          const y = 232 + i * 150;
          return (
            <g key={w}>
              <line x1={30} y1={y - 72} x2={630} y2={y - 72} stroke={C.line} strokeWidth={4} />
              <Tag x={70} y={y} who={w} r={46} />
              <SvgText x={130} y={y + 2} size={44} color={WHO[w].c} anchor="start">{WHO[w].n}</SvgText>
              <SvgText x={380} y={y + 2} size={72} color={WHO[w].c}>{cells[i][0]}</SvgText>
              <SvgText x={560} y={y + 2} size={72} color={WHO[w].c}>{cells[i][1]}</SvgText>
            </g>
          );
        })}
      </svg>
    </ThumbFrame>
  );
};
