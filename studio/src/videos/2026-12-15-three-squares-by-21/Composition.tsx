import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark } from '../../lib/ui';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-15-three-squares-by-21';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// A number's colour = the remainder its square leaves mod 7 (same in every scene and the thumbnail).
const GREEN = '#0cc281'; // 1
const PURPLE = '#7b61ff'; // 2
const AMBER = '#f59e0b'; // 4
const GREY = '#9ca3af'; // 0
const BLUE = C.blue;
const SQCOL: Record<number, string> = { 0: GREY, 1: GREEN, 2: PURPLE, 4: AMBER };
const colOf = (n: number) => SQCOL[(n * n) % 7];
const CHOICES = ['384', '392', '432', '441', '512'];
const GROUPS: { r: number; nums: number[] }[] = [
  { r: 1, nums: [1, 6, 8, 13, 15, 20] },
  { r: 2, nums: [3, 4, 10, 11, 17, 18] },
  { r: 4, nums: [2, 5, 9, 12, 16, 19] },
  { r: 0, nums: [7, 14, 21] },
];
const GRID = [
  [21, 15, 9, 3, 18, 12, 6],
  [7, 1, 16, 10, 4, 19, 13],
  [14, 8, 2, 17, 11, 5, 20],
];
const tc = (col: string, tex: string) => `\\textcolor{${col}}{${tex}}`;

// ---------- helpers ----------

const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({ x = 0, y, tex, start, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: s.transform }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; center?: boolean; out?: number; weight?: number; children: React.ReactNode }> = ({
  x, y, start, color = C.ink, size = 42, w, center, out, weight = 900, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - (w ?? 800) / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg?: string; border?: string; out?: number; dir?: 'row' | 'column'; gap?: number; children?: React.ReactNode }> = ({
  x, y, w, h, start, bg = C.card, border = C.line, out, dir = 'row', gap = 14, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, background: bg, border: `4px solid ${border}`, boxSizing: 'border-box', display: 'flex', flexDirection: dir, alignItems: 'center', justifyContent: 'center', gap, whiteSpace: 'nowrap', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

/** Green check or red cross, popping in at `start`. (x, y) = centre. */
const Mk: React.FC<{ kind: 'ok' | 'no'; x: number; y: number; start: number; size?: number; out?: number }> = ({ kind, x, y, start, size = 64, out }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (s <= 0) return null;
  const col = kind === 'ok' ? C.green : C.red;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={col} />
      {kind === 'ok' ? (
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
    {children}
  </svg>
);

/** A number chip coloured by its square's remainder mod 7. `ring` 0..1 draws the "multiple of 3" outline. (x, y) = top-left. */
const NumChip: React.FC<{ x: number; y: number; n: number; size?: number; opacity?: number; ring?: number; color?: string }> = ({ x, y, n, size = 84, opacity = 1, ring = 0, color }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size * 0.28, background: color ?? colOf(n), color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.52, fontWeight: 900, opacity, boxShadow: ring > 0 ? `0 0 0 5px rgba(246,247,251,${ring}), 0 0 0 10px rgba(51,51,51,${ring})` : 'none' }}>
    {n}
  </div>
);

const RowPill: React.FC<{ x: number; y: number; r: number; start: number }> = ({ x, y, r, start }) => (
  <Box x={x} y={y} w={130} h={84} start={start} bg={SQCOL[r]} border={SQCOL[r]}>
    <span style={{ fontSize: 56, color: '#fff', fontWeight: 900 }}>{r}</span>
  </Box>
);

// ---------- Question card + choices ----------

const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; mark?: { triples?: number; sum?: number; div?: number } }> = ({ x, y, w, size, start, mark = {} }) => {
  const f = useCurrentFrame();
  const M = (on: number | undefined, children: React.ReactNode) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ whiteSpace: 'nowrap' }}>
        {M(mark.triples, <>How many ordered triples <Tex tex="(a,b,c)" size={t} /></>)} of integers with <Tex tex="1\le a,b,c\le 21" size={t} />
      </div>
      <div style={{ whiteSpace: 'nowrap' }}>
        {M(mark.sum, <>have <Tex tex="a^2+b^2+c^2" size={t} /></>)} {M(mark.div, <>divisible by 21?</>)}
      </div>
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start: (i: number) => number; ok?: number; gap?: number }> = ({ x, y, size = 44, start, ok, gap = 20 }) => {
  const f = useCurrentFrame();
  const g = ok === undefined ? 0 : ease(f, ok, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const isOk = i === 3 && g > 0.5;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: isOk ? 'rgba(33,196,93,0.18)' : C.card, border: `4px solid ${isOk ? C.green : 'transparent'}`, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** "Rule for 3: all or none" sticky, top right (solution 1 after sol1-three). */
const Sticky: React.FC<{ start: number }> = ({ start }) => (
  <Box x={1340} y={125} w={520} h={135} start={start} border={GREEN} dir="column">
    <span style={{ fontSize: 34, color: C.muted, fontWeight: 900 }}>Rule for 3: all or none</span>
    <Tex tex="0+0+0 \;\;\text{or}\;\; 1+1+1" size={38} />
  </Box>
);

// ---------- Scene: intro ----------

const FRIENDS = [
  { L: 'a', col: BLUE },
  { L: 'b', col: C.violet },
  { L: 'c', col: C.primary },
];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq = at(scene, 1, 0.1);
  const plus = at(scene, 1, 0.3);
  const div = at(scene, 1, 0.55);
  const X0 = 150;
  const P = 440;
  return (
    <>
      {FRIENDS.map((fr, i) => {
        const x = X0 + i * P;
        const s = Math.min(1, pop(f, at(scene, 0, 0.08 + i * 0.12)));
        const sp = pop(f, sq + i * 4);
        return (
          <div key={fr.L}>
            <div style={{ position: 'absolute', left: x + 80, top: 160, width: 140, height: 140, borderRadius: '50%', background: fr.col, color: '#fff', fontSize: 88, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, opacity: s }}>{fr.L}</div>
            <div style={{ position: 'absolute', left: x, top: 330, width: 300, height: 290, borderRadius: 32, background: C.card, border: `5px solid ${fr.col}`, boxSizing: 'border-box', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: s, transform: `scale(${s})` }}>
              <span style={{ fontSize: 190, fontWeight: 900, color: fr.col }}>?</span>
              <span style={{ fontSize: 110, fontWeight: 900, color: C.ink, alignSelf: 'flex-start', marginTop: 28, opacity: Math.min(1, sp), transform: `scale(${Math.min(1, sp)})` }}>²</span>
            </div>
          </div>
        );
      })}
      <Tag x={740} y={650} start={at(scene, 0, 0.5)} size={46} color={C.muted} w={1100} center>each picks a number from 1 to 21</Tag>
      {[0, 1].map((i) => (
        <Tag key={i} x={X0 + i * P + 300 + 70} y={400} start={plus + i * 5} size={120} color={C.ink} w={100} center>+</Tag>
      ))}
      <Tag x={1400} y={420} start={div} size={104} color={C.violet}>÷ 21 ?</Tag>
    </>
  );
};

// ---------- Scene: question / name / pause ----------

const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={100} y={170} w={1720} size={48} start={at(scene, 0, 0.4)} mark={{ triples: at(scene, 0, 0.5), sum: at(scene, 1, 0.1), div: at(scene, 1, 0.7) }} />
    <ChoiceRow x={110} y={560} size={56} start={(i) => (i < 2 ? at(scene, 3, 0.1 + i * 0.5) : at(scene, 4, 0.05 + (i - 2) * 0.36))} />
  </>
);

const PauseScene = (seconds: number): SceneComponent => ({ scene }) => (
  <>
    <QuestionCard x={60} y={150} w={1330} size={36} start={-100} />
    <ChoiceRow x={60} y={430} size={46} gap={14} start={() => -100} />
    <Countdown scene={scene} seconds={seconds} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => (
  <>
    <Eq x={170} y={160} start={at(scene, 0, 0.15)} size={96} tex="(1,2,3)" />
    <Tag x={760} y={170} start={at(scene, 0, 0.35)} size={110} color={C.red} w={160} center>≠</Tag>
    <Eq x={1000} y={160} start={at(scene, 0, 0.5)} size={96} tex="(3,2,1)" />
    <Tag x={960} y={310} start={at(scene, 0, 0.7)} size={50} color={C.muted} w={1200} center>different triples</Tag>
    <Eq x={170} y={450} start={at(scene, 1, 0.1)} size={96} tex="21=3\times7" />
    <Box x={850} y={440} w={380} h={140} start={at(scene, 1, 0.5)} border={BLUE}><Tex tex="\div 3" size={80} /></Box>
    <div style={{ position: 'absolute', left: 1230, top: 440, width: 200, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, ...fadeUp(useCurrentFrame(), at(scene, 1, 0.65)) }}>
      <Mark on={at(scene, 1, 0.7)}>AND</Mark>
    </div>
    <Box x={1430} y={440} w={380} h={140} start={at(scene, 1, 0.8)} border={C.violet}><Tex tex="\div 7" size={80} /></Box>
  </>
);

// ---------- Scene: sol1-three ----------

const SOL3_ROWS = [
  { n: 1, sq: 1, r: 1 },
  { n: 2, sq: 4, r: 1 },
  { n: 3, sq: 9, r: 0 },
];

const Sol1Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const remCol = (r: number) => (r === 0 ? GREY : BLUE);
  const slotVals = (t: number) => (t < 0.62 ? [1, 1, 0] : [1, 1, 1]);
  const tSlot = (f - at(scene, 3, 0)) / Math.max(1, scene.lines[3].frames);
  const vals = slotVals(tSlot);
  const total = vals.reduce((a, b) => a + b, 0);
  const slotsShown = at(scene, 3, 0.15);
  const slotsOut = at(scene, 4, 0);
  const bigOut = at(scene, 4, 1) + 8;
  return (
    <>
      <Tag x={170} y={150} start={at(scene, 0, 0.2)} size={38} color={C.muted} w={160} center>n</Tag>
      <Tag x={360} y={150} start={at(scene, 0, 0.3)} size={38} color={C.muted} w={160} center>n²</Tag>
      <Tag x={620} y={150} start={at(scene, 0, 0.4)} size={38} color={C.muted} w={320} center>remainder ÷ 3</Tag>
      {SOL3_ROWS.map((r, i) => {
        const y = 215 + i * 100;
        return (
          <div key={r.n}>
            <Box x={90} y={y} w={700} h={86} start={at(scene, 0, 0.5 + i * 0.12)} />
            <Eq x={150} y={y + 6} start={at(scene, 0, 0.5 + i * 0.12)} size={56} tex={`${r.n}`} />
            <Eq x={300} y={y + 6} start={at(scene, 1, 0.12 + i * 0.27)} size={56} tex={`${r.n}^2=${r.sq}`} />
            <Tag x={620} y={y + 14} start={at(scene, 1, 0.22 + i * 0.27)} size={52} color={remCol(r.r)} w={100} center>{r.r}</Tag>
          </div>
        );
      })}
      <Tag x={90} y={535} start={at(scene, 1, 0.8)} size={40} color={C.muted}>1² = 1, 2² = 4, 3² = 9</Tag>
      {/* rule card */}
      <Box x={880} y={215} w={880} h={210} start={at(scene, 2, 0.25)} border={BLUE} dir="column" out={at(scene, 4, 0.2)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Tex tex="\text{multiple of }3\;\to\;" size={56} /><span style={{ fontSize: 70, color: GREY, fontWeight: 900 }}>0</span></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, at(scene, 2, 0.6)) }}><Tex tex="\text{any other}\;\to\;" size={56} /><span style={{ fontSize: 70, color: BLUE, fontWeight: 900 }}>1</span></div>
      </Box>
      {/* three slots */}
      {['a', 'b', 'c'].map((L, i) => (
        <div key={L}>
          <Tag x={880 + i * 190 + 70} y={455} start={slotsShown} size={48} color={C.muted} w={160} center out={slotsOut}>{`${L}²`}</Tag>
          <Box x={880 + i * 190} y={520} w={140} h={120} start={slotsShown} out={slotsOut} border={tSlot > 0.3 ? remCol(vals[i]) : C.line}>
            <span style={{ fontSize: 80, fontWeight: 900, color: tSlot > 0.3 ? remCol(vals[i]) : C.muted }}>{tSlot > 0.3 ? vals[i] : '?'}</span>
          </Box>
          {i < 2 && <Tag x={880 + i * 190 + 165} y={535} start={slotsShown} size={64} color={C.ink} w={50} center out={slotsOut}>+</Tag>}
        </div>
      ))}
      <Tag x={1450} y={535} start={slotsShown} size={64} color={C.ink} w={50} center out={slotsOut}>=</Tag>
      <Box x={1500} y={520} w={140} h={120} start={slotsShown} out={slotsOut} border={C.ink}>
        <span style={{ fontSize: 80, fontWeight: 900, opacity: tSlot > 0.3 ? 1 : 0 }}>{total}</span>
      </Box>
      <Tag x={1260} y={665} start={slotsShown} size={40} color={C.muted} w={800} center out={slotsOut}>remainders add up</Tag>
      {/* outcomes */}
      <Box x={880} y={470} w={420} h={170} start={at(scene, 4, 0.3)} border={C.green} bg="rgba(33,196,93,0.08)" dir="column" out={bigOut}>
        <Tex tex="0+0+0=0" size={48} />
        <span style={{ fontSize: 34, color: C.muted }}>all multiples of 3</span>
      </Box>
      <Box x={1340} y={470} w={420} h={170} start={at(scene, 4, 0.5)} border={C.green} bg="rgba(33,196,93,0.08)" dir="column" out={bigOut}>
        <Tex tex="1+1+1=3" size={48} />
        <span style={{ fontSize: 34, color: C.muted }}>none of them</span>
      </Box>
      <Tag x={1320} y={675} start={at(scene, 4, 0.62)} size={44} color={C.red} w={900} center out={bigOut}>a total of 1 or 2 ✗ does not work</Tag>
      <Sticky start={bigOut + 4} />
    </>
  );
};

// ---------- Scene: sol1-seven ----------

const REM7 = [1, 2, 3, 4, 5, 6, 7].map((n) => ({ n, sq: n * n, r: (n * n) % 7 }));

const Sol1Seven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const NX = 860; // number line left
  const U = 64; // px per unit
  const p = ease(f, at(scene, 3, 0.4), 14);
  return (
    <>
      <Tag x={170} y={140} start={at(scene, 0, 0.1)} size={38} color={C.muted} w={160} center>n</Tag>
      <Tag x={350} y={140} start={at(scene, 0, 0.15)} size={38} color={C.muted} w={160} center>n²</Tag>
      <Tag x={590} y={140} start={at(scene, 0, 0.2)} size={38} color={C.muted} w={320} center>remainder ÷ 7</Tag>
      {REM7.map((r, i) => {
        const y = 200 + i * 80;
        return (
          <div key={r.n}>
            <Box x={90} y={y} w={640} h={70} start={at(scene, 0, 0.2 + i * 0.1)} />
            <Eq x={150} y={y + 2} start={at(scene, 0, 0.25 + i * 0.1)} size={48} tex={`${r.n}`} />
            <Eq x={290} y={y + 2} start={at(scene, 0, 0.3 + i * 0.1)} size={48} tex={`${r.n}^2=${r.sq}`} />
            <Box x={560} y={y + 4} w={64} h={62} start={at(scene, 1, 0.1 + i * 0.12)} bg={SQCOL[r.r]} border={SQCOL[r.r]}>
              <span style={{ fontSize: 46, color: '#fff', fontWeight: 900 }}>{r.r}</span>
            </Box>
          </div>
        );
      })}
      {/* set of remainders */}
      <Box x={860} y={290} w={760} h={96} start={at(scene, 2, 0.35)} border={C.violet}>
        <span style={{ fontSize: 60, fontWeight: 900, color: C.muted }}>{'{'}</span>
        {[0, 1, 2, 4].map((v) => (
          <div key={v} style={{ width: 64, height: 62, borderRadius: 16, background: SQCOL[v], color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
        ))}
        <span style={{ fontSize: 60, fontWeight: 900, color: C.muted }}>{'}'}</span>
      </Box>
      <Eq x={860} y={420} start={at(scene, 3, 0.2)} size={60} tex="4+4+4=12" />
      <Tag x={1380} y={436} start={at(scene, 3, 0.55)} size={44} color={C.ink}>so the total is 0 or 7</Tag>
      {/* number line 0..14 */}
      <Svg>
        <g opacity={p}>
          <line x1={NX} y1={600} x2={NX + 12 * U} y2={600} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <line x1={NX + 12 * U} y1={600} x2={NX + 14 * U} y2={600} stroke={GREY} strokeWidth={5} strokeDasharray="10 10" />
          {range(15).map((k) => (
            <line key={k} x1={NX + k * U} y1={588} x2={NX + k * U} y2={612} stroke={k > 12 ? GREY : C.ink} strokeWidth={4} />
          ))}
          <text x={NX + 12 * U} y={662} fontFamily={NUNITO} fontWeight={800} fontSize={44} textAnchor="middle" fill={C.muted}>12</text>
          <text x={NX + 14 * U} y={662} fontFamily={NUNITO} fontWeight={800} fontSize={44} textAnchor="middle" fill={GREY}>14</text>
          <path d={`M${NX + 14 * U - 22} 566 L${NX + 14 * U + 22} 590 M${NX + 14 * U + 22} 566 L${NX + 14 * U - 22} 590`} stroke={C.red} strokeWidth={6} strokeLinecap="round" />
        </g>
        {[0, 7].map((k) => {
          const s = Math.min(1, pop(f, at(scene, 3, 0.75 + k * 0.01)));
          return (
            <g key={k} opacity={s}>
              <circle cx={NX + k * U} cy={600} r={22 * s} fill={C.violet} />
              <text x={NX + k * U} y={668} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" fill={C.violet}>{k}</text>
            </g>
          );
        })}
      </Svg>
      <Box x={860} y={710} w={330} h={100} start={at(scene, 4, 0.35)} border={GREY}><Tex tex={tc(GREY, '0+0+0')} size={60} /></Box>
      <Box x={1230} y={710} w={560} h={100} start={at(scene, 5, 0.3)} border={C.violet}>
        <Tex tex={`${tc(GREEN, '1')}+${tc(PURPLE, '2')}+${tc(AMBER, '4')}=7`} size={64} />
      </Box>
      <Sticky start={-100} />
    </>
  );
};

// ---------- Scene: sol1-colors ----------

const RY = [185, 310, 435, 560];
const CX0 = 330;
const CP = 95;
const rowPos = (n: number) => {
  const gi = GROUPS.findIndex((g) => g.nums.includes(n));
  return { x: CX0 + GROUPS[gi].nums.indexOf(n) * CP, y: RY[gi], gi };
};
const ORDERS = [
  [GREEN, PURPLE, AMBER],
  [GREEN, AMBER, PURPLE],
  [PURPLE, GREEN, AMBER],
  [PURPLE, AMBER, GREEN],
  [AMBER, GREEN, PURPLE],
  [AMBER, PURPLE, GREEN],
];
const MULT3 = [6, 15, 3, 18, 9, 12];

const Sol1Colors: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = scene.lines[2];
  const k = Math.max(0, Math.min(5, Math.floor(((f - at(scene, 2, 0.3)) / (l2.frames * 0.62)) * 6)));
  const seen = f >= at(scene, 2, 0.3);
  const slotsOut = at(scene, 3, 0);
  const SX = 1100;
  return (
    <>
      <Tag x={110} y={132} start={at(scene, 0, 0.05)} size={32} color={C.muted}>what a square leaves ÷ 7</Tag>
      {GROUPS.map((g, gi) => (
        <RowPill key={g.r} x={110} y={RY[gi]} r={g.r} start={at(scene, 0, 0.05 + gi * 0.05)} />
      ))}
      {range(21).map((i) => {
        const n = i + 1;
        const { x, y } = rowPos(n);
        const st = at(scene, 0, 0.08 + (i / 21) * 0.7);
        const p = ease(f, st, 18);
        const sx = 230 + i * 80;
        const sy = 770;
        const ring = MULT3.includes(n) ? ease(f, at(scene, 3, 0.3 + MULT3.indexOf(n) * 0.08), 10) : 0;
        return <NumChip key={n} n={n} x={sx + (x - sx) * p} y={sy + (y - sy) * p} opacity={ease(f, st - 10, 8)} ring={ring} />;
      })}
      {/* counts and 2 + 4 */}
      {GROUPS.map((g, gi) => (
        <Box key={g.r} x={CX0 + 6 * CP - (gi === 3 ? 3 * CP : 0) + 8} y={RY[gi] + 4} w={80} h={76} start={at(scene, 1, 0.1 + gi * 0.2)} border={SQCOL[g.r]}>
          <span style={{ fontSize: 52, fontWeight: 900, color: SQCOL[g.r] }}>×{g.nums.length}</span>
        </Box>
      ))}
      {GROUPS.slice(0, 3).map((g, gi) => (
        <Eq key={g.r} x={CX0 + 6 * CP + 110} y={RY[gi] + 6} start={at(scene, 3, 0.45 + gi * 0.1)} size={52} tex="2+4" />
      ))}
      {/* slots: a, b, c take one colour each */}
      {['a', 'b', 'c'].map((L, i) => (
        <div key={L}>
          <Tag x={SX + i * 160 + 60} y={285} start={at(scene, 2, 0.15)} size={48} color={C.muted} w={120} center out={slotsOut}>{L}</Tag>
          <Box x={SX + i * 160} y={340} w={120} h={120} start={at(scene, 2, 0.15)} out={slotsOut} border={seen ? ORDERS[k][i] : C.line} bg={seen ? ORDERS[k][i] : C.card}>{''}</Box>
        </div>
      ))}
      <Tag x={SX} y={500} start={at(scene, 2, 0.3)} size={90} color={C.violet} out={slotsOut}>{`×${seen ? k + 1 : 1}`}</Tag>
      {ORDERS.map((o, j) => (
        <div key={j} style={{ position: 'absolute', left: 1600 + (j % 2) * 140, top: 330 + Math.floor(j / 2) * 56, display: 'flex', gap: 8, opacity: seen && j <= k ? 0.55 * fadeTo(f, slotsOut, 0, 10) : 0 }}>
          {o.map((c, q) => (
            <div key={q} style={{ width: 30, height: 30, borderRadius: 9, background: c }} />
          ))}
        </div>
      ))}
      {/* counting */}
      <Tag x={1230} y={295} start={at(scene, 4, 0.1)} size={36} color={C.muted}>all multiples of 3</Tag>
      <Eq x={1230} y={335} start={at(scene, 4, 0.15)} size={56} tex="2\times2\times2=2^3=8" />
      <Tag x={1230} y={440} start={at(scene, 4, 0.5)} size={36} color={C.muted}>none of them</Tag>
      <Eq x={1230} y={480} start={at(scene, 4, 0.55)} size={56} tex="4\times4\times4=4^3=64" />
      <Eq x={1230} y={610} start={at(scene, 5, 0.1)} size={64} tex="8+64=72" />
      <Tag x={1665} y={635} start={at(scene, 5, 0.15)} size={40} color={C.muted}>per order</Tag>
      <Eq x={1230} y={700} start={at(scene, 5, 0.55)} size={84} tex="6\times72=432" />
      <Sticky start={-100} />
    </>
  );
};

// ---------- Scene: sol1-sevens ----------

const Sol1Sevens: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ringP = ease(f, at(scene, 1, 0.1), 12);
  return (
    <>
      <Box x={90} y={150} w={580} h={150} start={at(scene, 0, 0.2)} border={GREY} bg="rgba(156,163,175,0.14)">{''}</Box>
      {[7, 14, 21].map((n, i) => (
        <NumChip key={n} n={n} x={140 + i * 170} y={185} size={110} opacity={ease(f, at(scene, 0, 0.25 + i * 0.1), 10)} ring={n === 21 ? ringP : 0} />
      ))}
      <Tag x={110} y={315} start={at(scene, 0, 0.5)} size={38} color={C.muted}>multiples of 7</Tag>
      <Eq x={730} y={190} start={at(scene, 1, 0.45)} size={56} tex="(21,21,21)\to 1" />
      {[0, 1, 2].map((i) => (
        <Box key={i} x={90 + i * 290} y={380} w={260} h={100} start={at(scene, 2, 0.12 + i * 0.1)} border={GREY}>
          <span style={{ fontSize: 48, fontWeight: 900 }}>7 or 14</span>
        </Box>
      ))}
      <Eq x={980} y={385} start={at(scene, 2, 0.45)} size={60} tex="2\times2\times2=2^3=8" />
      <Eq x={980} y={485} start={at(scene, 2, 0.75)} size={60} tex="1+8=9" />
      <Eq x={90} y={580} start={at(scene, 3, 0.15)} size={110} tex="432+9" />
      <Eq x={540} y={580} start={at(scene, 3, 0.78)} size={110} tex="=441" color={C.green} />
      <ChoiceRow x={100} y={740} size={46} start={() => at(scene, 0, 0.1)} ok={at(scene, 3, 1.0)} />
      <Answer x={1620} y={660} value="441" start={at(scene, 3, 1.0)} chime={CHIME} />
      <Sticky start={-100} />
    </>
  );
};

// ---------- Scene: sol2-grid ----------

const GX = 400;
const GW = 200;
const GY = 295;
const GH = 148;
const COLTINT = [GREY, GREEN, AMBER, PURPLE, PURPLE, AMBER, GREEN];

const Sol2Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tint = ease(f, at(scene, 3, 0.2), 14);
  const cell = (n: number) => ({ r: n % 3, c: n % 7 });
  const pick = ease(f, at(scene, 2, 0.45), 10);
  return (
    <>
      <Tag x={110} y={190} start={at(scene, 1, 0.1)} size={36} color={C.muted} w={270}>÷ 3 remainder ↓</Tag>
      <Tag x={GX + 3.5 * GW} y={140} start={at(scene, 1, 0.3)} size={38} color={C.muted} w={900} center>÷ 7 remainder →</Tag>
      {range(7).map((c) => {
        const bg = tint > 0 ? COLTINT[c] : C.card;
        return (
          <Box key={c} x={GX + c * GW + 5} y={190} w={GW - 10} h={90} start={at(scene, 1, 0.3 + c * 0.03)} border={tint > 0 ? COLTINT[c] : C.line} bg={tint > 0.5 ? bg : C.card}>
            <span style={{ fontSize: 56, fontWeight: 900, color: tint > 0.5 ? '#fff' : C.ink }}>{c}</span>
          </Box>
        );
      })}
      {range(3).map((r) => (
        <Box key={r} x={125} y={GY + r * GH + 4} w={250} h={GH - 8} start={at(scene, 1, 0.1 + r * 0.08)} border={C.line}>
          <span style={{ fontSize: 72, fontWeight: 900, color: C.ink }}>{r}</span>
        </Box>
      ))}
      {range(21).map((i) => {
        const r = Math.floor(i / 7);
        const c = i % 7;
        return <Box key={i} x={GX + c * GW + 5} y={GY + r * GH + 4} w={GW - 10} h={GH - 8} start={at(scene, 0, 0.15 + (i / 21) * 0.6)} border={C.line}>{''}</Box>;
      })}
      {range(21).map((i) => {
        const n = i + 1;
        const { r, c } = cell(n);
        const st = at(scene, 1, 0.4 + (i / 21) * 0.45);
        const p = ease(f, st, 10);
        const col = tint > 0 ? colOf(n) : C.ink;
        const isPick = n === 10 && pick > 0;
        return (
          <div key={n} style={{ position: 'absolute', left: GX + c * GW + 5, top: GY + r * GH + 4 - (1 - p) * 70, width: GW - 10, height: GH - 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, color: col, opacity: p, borderRadius: 18, boxShadow: isPick ? `inset 0 0 0 6px ${C.red}` : 'none' }}>
            {n}
          </div>
        );
      })}
      <Tag x={GX + 3.5 * GW} y={772} start={at(scene, 2, 0.1)} size={46} color={C.ink} w={1200} center out={at(scene, 2, 0.45)}>21 numbers = 21 cells</Tag>
      <Tag x={GX + 3.5 * GW} y={772} start={at(scene, 2, 0.55)} size={46} color={C.red} w={1200} center out={at(scene, 3, 0.05)}>10 → row 1, column 3</Tag>
      <Svg>
        <g opacity={ease(f, at(scene, 3, 0.45), 14)} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M108 ${GY + 6} H92 V${GY + 3 * GH - 6} H108`} />
          <path d={`M${GX + 6} ${GY + 3 * GH + 14} V${GY + 3 * GH + 30} H${GX + 7 * GW - 6} V${GY + 3 * GH + 14}`} />
        </g>
        <text transform={`translate(60 ${GY + 1.5 * GH}) rotate(-90)`} fontFamily={NUNITO} fontWeight={900} fontSize={42} textAnchor="middle" fill={C.ink} opacity={ease(f, at(scene, 3, 0.5), 14)}>rule for 3</text>
        <text x={GX + 3.5 * GW} y={GY + 3 * GH + 76} fontFamily={NUNITO} fontWeight={900} fontSize={42} textAnchor="middle" fill={C.ink} opacity={ease(f, at(scene, 3, 0.7), 14)}>rule for 7</text>
      </Svg>
    </>
  );
};

// ---------- Scene: sol2-count ----------

const Sol2Count: SceneComponent = ({ scene }) => (
  <>
    <Box x={90} y={140} w={800} h={520} start={at(scene, 0, 0.05)} border={BLUE}>{''}</Box>
    <Box x={980} y={140} w={880} h={520} start={at(scene, 1, 0.05)} border={C.violet}>{''}</Box>
    <Tag x={130} y={160} start={at(scene, 0, 0.1)} size={52} color={BLUE}>Rows: rule for 3</Tag>
    {[0, 1, 2].map((r) => (
      <Box key={r} x={130 + r * 190} y={250} w={170} h={90} start={at(scene, 0, 0.2 + r * 0.05)} border={r === 0 ? GREEN : C.line} bg={r === 0 ? 'rgba(12,194,129,0.1)' : C.card}>
        <span style={{ fontSize: 44, fontWeight: 900 }}>row {r}</span>
      </Box>
    ))}
    <Tag x={130} y={355} start={at(scene, 0, 0.45)} size={38} color={C.muted} w={740}>all three in row 0: 1 way. None in row 0: each picks row 1 or 2.</Tag>
    <Eq x={130} y={480} start={at(scene, 0, 0.7)} size={64} tex="1+2^3=1+8=9" />
    <Tag x={1020} y={160} start={at(scene, 1, 0.1)} size={52} color={C.violet}>Columns: rule for 7</Tag>
    <Box x={1020} y={250} w={200} h={90} start={at(scene, 1, 0.3)} border={GREY}><span style={{ fontSize: 44, fontWeight: 900 }}>col 0</span></Box>
    <Eq x={1250} y={262} start={at(scene, 1, 0.55)} size={56} tex="\to 1" />
    {[
      { l: 'cols 1, 6', c: GREEN },
      { l: 'cols 2, 5', c: AMBER },
      { l: 'cols 3, 4', c: PURPLE },
    ].map((p, i) => (
      <Box key={p.l} x={1020 + i * 275} y={365} w={255} h={80} start={at(scene, 2, 0.1 + i * 0.1)} border={p.c} bg={p.c}>
        <span style={{ fontSize: 40, fontWeight: 900, color: '#fff' }}>{p.l}</span>
      </Box>
    ))}
    <Eq x={1020} y={470} start={at(scene, 2, 0.55)} size={56} tex="6\times2^3=6\times8=48" />
    <Eq x={1020} y={560} start={at(scene, 3, 0.15)} size={52} tex="1+48=49" />
    <Eq x={90} y={690} start={at(scene, 3, 0.55)} size={104} tex="9\times49=441" color={C.green} />
    <Box x={870} y={690} w={990} h={130} start={at(scene, 4, 0.45)} border={C.violet} dir="column" gap={2}>
      <span style={{ fontSize: 46, fontWeight: 900 }}>Split the divisor into two parts</span>
      <span style={{ fontSize: 46, fontWeight: 900 }}>with no common factor: <span style={{ color: C.violet }}>21 = 3 × 7</span></span>
    </Box>
  </>
);

// ---------- Scene: traps ----------

const TRAPS = [
  { v: '432', eq: '432=9\\times48', note: 'case 1 only: forgets all multiples of 7', line: 0 },
  { v: '392', eq: '392=8\\times49', note: 'forgets all multiples of 3', line: 1 },
  { v: '384', eq: '384=8\\times48', note: 'forgets both', line: 2 },
  { v: '512', eq: '512=2^9', note: 'no factor of 3 or 7', line: 3 },
];
const LET: Record<string, string> = { '432': 'C', '392': 'B', '384': 'A', '512': 'E' };
const TBL = [
  { v: '384', a: false, b: false },
  { v: '392', a: false, b: true },
  { v: '432', a: true, b: false },
  { v: '441', a: true, b: true },
  { v: '512', a: false, b: false },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const win = ease(f, at(scene, 4, 0.8), 12);
  return (
    <>
      {TRAPS.map((t, i) => (
        <Box key={t.v} x={90} y={145 + i * 142} w={900} h={132} start={at(scene, t.line, 0.2)} border={C.red} bg="rgba(239,67,67,0.06)" dir="column" gap={2}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <span style={{ fontSize: 44, color: C.red, fontWeight: 900 }}>{LET[t.v]}</span>
            <Tex tex={t.eq} size={52} />
          </div>
          <span style={{ fontSize: 34, color: C.muted }}>{t.note}</span>
        </Box>
      ))}
      <Tag x={1040} y={150} start={at(scene, 4, 0.1)} size={36} color={C.muted} w={280}>choice</Tag>
      <Tag x={1305} y={150} start={at(scene, 4, 0.1)} size={32} color={C.muted} w={290} center>multiple of 9?</Tag>
      <Tag x={1580} y={150} start={at(scene, 4, 0.1)} size={32} color={C.muted} w={290} center>multiple of 49?</Tag>
      {TBL.map((r, i) => {
        const y = 215 + i * 100;
        const isWin = r.v === '441';
        const st = at(scene, 4, 0.2 + i * 0.1);
        return (
          <div key={r.v}>
            <Box x={1030} y={y} w={830} h={88} start={st} border={isWin && win > 0.5 ? C.green : C.line} bg={isWin && win > 0.5 ? 'rgba(33,196,93,0.14)' : C.card}>{''}</Box>
            <Tag x={1070} y={y + 14} start={st} size={52} color={C.ink}>{r.v}</Tag>
            {r.a && <Mk kind="ok" x={1450} y={y + 44} start={st + 6} size={54} />}
            {r.a === false && <Mk kind="no" x={1450} y={y + 44} start={st + 6} size={54} />}
            {r.b && <Mk kind="ok" x={1720} y={y + 44} start={st + 10} size={54} />}
            {r.b === false && <Mk kind="no" x={1720} y={y + 44} start={st + 10} size={54} />}
          </div>
        );
      })}
      <Tag x={1445} y={725} start={at(scene, 4, 0.85)} size={42} color={C.green} w={800} center>only 441 passes both</Tag>
      <Eq x={90} y={735} start={at(scene, 5, 0.45)} size={64} tex="21^3\div21=441" />
      <Box x={650} y={735} w={340} h={84} start={at(scene, 5, 0.75)} border={AMBER} bg="rgba(245,158,11,0.14)">
        <span style={{ fontSize: 44, fontWeight: 900, color: '#b45309' }}>guess ≠ proof</span>
      </Box>
    </>
  );
};

// ---------- Scenes: variant ----------

const VariantCard: React.FC<{ y: number; x?: number; size: number; w: number; start: number; mark?: number }> = ({ y, x = 100, size, w, start, mark }) => {
  const f = useCurrentFrame();
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ whiteSpace: 'nowrap' }}>
        How many ordered pairs <Tex tex="(a,b)" size={t} />, each from 1 to 15,
      </div>
      <div style={{ whiteSpace: 'nowrap' }}>
        {mark === undefined ? <>make <Tex tex="a^2+b^2" size={t} /> divisible by 15?</> : <Mark on={mark}>make <Tex tex="a^2+b^2" size={t} /> divisible by 15?</Mark>}
      </div>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <VariantCard y={230} w={1500} size={56} start={at(scene, 0, 0.3)} mark={at(scene, 1, 0.3)} />
    <Tag x={100} y={560} start={at(scene, 1, 0.7)} size={50} color={C.muted}>same method, new numbers</Tag>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard y={230} x={60} w={1200} size={46} start={-100} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: variant-answer ----------

const PAIRS = ['(3,6)', '(3,9)', '(6,3)', '(6,12)', '(9,3)', '(9,12)', '(12,6)', '(12,9)', '(15,15)'];
const SQ5 = [1, 2, 3, 4, 5].map((n) => ({ n, sq: n * n, r: (n * n) % 5 }));

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const leftOut = at(scene, 6, 0.02);
  const rc = (r: number) => (r === 0 ? GREY : r === 1 ? GREEN : AMBER);
  return (
    <>
      <Eq x={100} y={140} start={at(scene, 0, 0.3)} size={72} tex="15=3\times5" out={leftOut} />
      <Eq x={100} y={250} start={at(scene, 1, 0.3)} size={56} tex="0+1=1" out={leftOut} />
      <Mk kind="no" x={430} y={285} start={at(scene, 1, 0.34)} size={50} out={leftOut} />
      <Eq x={100} y={330} start={at(scene, 1, 0.45)} size={56} tex="1+1=2" out={leftOut} />
      <Mk kind="no" x={430} y={365} start={at(scene, 1, 0.5)} size={50} out={leftOut} />
      <Eq x={100} y={410} start={at(scene, 1, 0.65)} size={56} tex="0+0=0" out={leftOut} />
      <Mk kind="ok" x={430} y={445} start={at(scene, 1, 0.7)} size={50} out={leftOut} />
      <Tag x={100} y={495} start={at(scene, 1, 0.85)} size={40} color={BLUE} out={leftOut}>both are multiples of 3 → 1 way</Tag>
      {/* squares ÷ 5 */}
      <Tag x={860} y={140} start={at(scene, 2, 0.1)} size={40} color={C.muted} w={160}>n</Tag>
      <Tag x={860} y={210} start={at(scene, 2, 0.1)} size={40} color={C.muted} w={160}>n²</Tag>
      <Tag x={860} y={280} start={at(scene, 2, 0.1)} size={32} color={C.muted} w={200}>left over ÷ 5</Tag>
      {SQ5.map((q, i) => (
        <div key={q.n}>
          <Eq x={1090 + i * 150} y={140} start={at(scene, 2, 0.15 + i * 0.1)} size={52} tex={`${q.n}`} />
          <Eq x={1090 + i * 150} y={208} start={at(scene, 2, 0.2 + i * 0.1)} size={52} tex={`${q.sq}`} />
          <Box x={1090 + i * 150} y={272} w={64} h={62} start={at(scene, 2, 0.25 + i * 0.1)} bg={rc(q.r)} border={rc(q.r)}>
            <span style={{ fontSize: 44, color: '#fff', fontWeight: 900 }}>{q.r}</span>
          </Box>
        </div>
      ))}
      <Tag x={860} y={365} start={at(scene, 2, 0.8)} size={42} color={C.ink}>a square leaves 0, 1 or 4</Tag>
      <Box x={860} y={440} w={280} h={90} start={at(scene, 3, 0.25)} border={GREY}><Tex tex={tc(GREY, '0+0')} size={56} /></Box>
      <Box x={1170} y={440} w={400} h={90} start={at(scene, 3, 0.5)} border={C.violet}><Tex tex={`${tc(GREEN, '1')}+${tc(AMBER, '4')}=5`} size={56} /></Box>
      <Tag x={860} y={555} start={at(scene, 4, 0.2)} size={34} color={C.muted}>both 0: 1 way. 1 and 4: 2 orders × 2 × 2</Tag>
      <Eq x={860} y={605} start={at(scene, 4, 0.6)} size={60} tex="1+2\times2\times2=1+8=9" />
      <Eq x={860} y={705} start={at(scene, 5, 0.1)} size={64} tex="1\times9=9" />
      {/* the 9 pairs */}
      {PAIRS.map((p, i) => (
        <Box key={p} x={90 + (i % 3) * 245} y={575 + Math.floor(i / 3) * 80} w={225} h={68} start={at(scene, 5, 0.3 + i * 0.06)} border={C.green} bg="rgba(33,196,93,0.08)">
          <Tex tex={p} size={48} />
        </Box>
      ))}
      <Answer x={1710} y={480} value="9" start={at(scene, 5, 0.9)} chime={CHIME} />
      {/* the guess */}
      <Eq x={100} y={200} start={at(scene, 6, 0.15)} size={64} tex="15\times15\div15=15" color={C.red} />
      <Mk kind="no" x={790} y={232} start={at(scene, 6, 0.4)} size={60} />
      <Tag x={100} y={330} start={at(scene, 6, 0.55)} size={44} color={C.muted} w={700}>the 1-in-15 guess</Tag>
      <Eq x={100} y={410} start={at(scene, 6, 0.7)} size={80} tex="9" color={C.green} />
      <Mk kind="ok" x={250} y={445} start={at(scene, 6, 0.75)} size={60} />
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const step = (i: number, n: string, txt: string, st: number) => (
    <Box key={i} x={110 + i * 590} y={420} w={560} h={150} start={st} border={C.violet}>
      <span style={{ fontSize: 60, fontWeight: 900, color: C.violet }}>{n}</span>
      <span style={{ fontSize: 40, whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.2, maxWidth: 400 }}>{txt}</span>
    </Box>
  );
  return (
    <>
      <Box x={150} y={170} w={1620} h={170} start={at(scene, 0, 0.2)} border={GREEN}>
        <Tex tex="\div 21\;\to\;\text{test }\div 3\text{ and }\div 7\text{ separately}" size={62} />
      </Box>
      {step(0, '1', 'List square remainders', at(scene, 1, 0.1))}
      {step(1, '2', 'Count each part', at(scene, 1, 0.4))}
      {step(2, '3', 'Multiply', at(scene, 1, 0.7))}
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: PauseScene(5),
  'sol1-three': Sol1Three,
  'sol1-seven': Sol1Seven,
  'sol1-colors': Sol1Colors,
  'sol1-sevens': Sol1Sevens,
  'sol2-grid': Sol2Grid,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-12-15-three-squares-by-21-thumb`): a² + b² + c² over ÷ 21, and the 3×7 grid coloured by column. No answer.
export const Thumb: React.FC = () => {
  const CW = 86;
  const CH = 84;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="x" style={{ color: C.red }}>432?</span>]}>
      <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 40, display: 'flex', justifyContent: 'center' }}>
          <Tex tex="a^2+b^2+c^2" size={82} />
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontSize: 84, fontWeight: 900, color: C.violet }}>÷ 21</div>
        <svg viewBox="0 0 660 660" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {GRID.map((row, r) =>
            row.map((n, c) => (
              <g key={n}>
                <rect x={30 + c * (CW - 0) + 3} y={340 + r * CH + 3} width={CW - 6} height={CH - 6} rx={14} fill={COLTINT[c]} />
                <text x={30 + c * CW + CW / 2} y={340 + r * CH + CH / 2 + 15} fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle" fill="#fff">{n}</text>
              </g>
            )),
          )}
        </svg>
      </div>
    </ThumbFrame>
  );
};
