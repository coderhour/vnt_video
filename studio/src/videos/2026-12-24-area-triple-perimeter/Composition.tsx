import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, AREA_FILL, Badge, BLU, Box, Card, ChoiceChip, ChoiceRow, Chime, Eq, ERR, GRN, Lbl, MarkIcon, OK, Say, SLUG, STRIP, STRIP2, Strike, Tag, TICK, VIO, Vis } from './parts';
import WORDS from './words.json';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if it isn't said. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

// KaTeX letters: side a = violet, side b = green.
const a = '{\\color{#7b61ff}a}';
const b = '{\\color{#0cc281}b}';
const CH = [48, 50, 64, 98, 104];
const Q = <>A rectangle has whole-number side lengths, and its area is 3 times its perimeter. What is the largest possible perimeter of the rectangle?</>;
const PAIRS: [number, number][] = [[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]];

/** A plain a × b rectangle, deliberately off-scale (7 : 4 fits no rectangle that works). */
const GenRect: React.FC<{ x: number; y: number; w: number; start: number; labels?: boolean }> = ({ x, y, w, start, labels = true }) => {
  const h = (w * 4) / 7;
  return (
    <>
      <Box x={x} y={y} w={w} h={h} start={start} fill={AREA_FILL} stroke={AMB} sw={8} />
      {labels && (
        <>
          <Lbl x={x + w / 2} y={y + h + 40} start={start + 4} color={GRN} size={60}><i>b</i></Lbl>
          <Lbl x={x - 40} y={y + h / 2} start={start + 4} color={VIO} size={60}><i>a</i></Lbl>
        </>
      )}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const area = wf(scene, 0, 'area');
  const per = wf(scene, 0, 'perimeter');
  const how = wf(scene, 0, 'how big');
  const L = 2 * (560 + 320);
  return (
    <Bg>
      <GenRect x={680} y={180} w={560} start={-20} labels={false} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={684} y={184} width={552} height={312} fill="none" stroke={AMB} strokeWidth={22} strokeLinecap="round" strokeDasharray={`120 ${L - 120}`} strokeDashoffset={-((f * 14) % L)} />
      </svg>
      <Tag x={487} y={610} start={area} color={BLU} size={64}>Area</Tag>
      <Lbl x={827} y={657} start={per - 4} size={90} color={C.muted}>=</Lbl>
      <Tag x={967} y={610} start={per} color={AMB} size={64}>3 × Perimeter</Tag>
      <Lbl x={960} y={780} start={how} size={72} color={VIO}>how big?</Lbl>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['forty eight', 'fifty', 'sixty four', 'ninety eight', 'hundred four'];
  return (
    <Bg>
      <Card x={120} y={160} w={1680} start={0} style={{ fontSize: 58, fontWeight: 600, lineHeight: 1.32, padding: '24px 40px' }}>
        A rectangle has <Mark on={wf(scene, 1, 'whole number')}>whole-number side lengths</Mark>, and its <Mark on={wf(scene, 1, 'area')}>area is 3 times its perimeter</Mark>. What is the <Mark on={wf(scene, 2, 'largest')}>largest possible perimeter</Mark> of the rectangle?
      </Card>
      <ChoiceRow x={463} y={480} items={CH} size={60} start={() => 4} pulse={(i) => wf(scene, 3, pulses[i], i === 1 ? 0 : 0)} />
      <GenRect x={786} y={620} w={350} start={8} labels={false} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1680} start={-10} style={{ fontSize: 52, fontWeight: 700, textAlign: 'center', padding: '16px 30px' }}>Area = 3 × perimeter. Largest possible perimeter?</Card>
    <GenRect x={200} y={340} w={490} start={wf(scene, 0, 'shorter') - 6} />
    <Eq x={820} y={320} start={wf(scene, 0, 'perimeter is')} tex={`\\text{Perimeter} = 2${a} + 2${b}`} size={64} color={AMB} />
    <Eq x={820} y={440} start={wf(scene, 1, 'six')} tex={`3 \\times (2${a} + 2${b}) = 6${a} + 6${b}`} size={60} color={AMB} />
    <Box x={820} y={555} w={630} h={130} start={wf(scene, 1, 'must')} stroke={OK} sw={6} r={20} />
    <Eq x={860} y={580} start={wf(scene, 1, 'must equal')} tex={`${a} \\times ${b} = 6${a} + 6${b}`} size={68} />
    <ChoiceRow x={530} y={730} items={CH} size={48} start={() => -10} />
  </Bg>
);

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={90} y={150} w={1120} start={0} style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{Q}</Card>
    <ChoiceRow x={95} y={490} items={CH} size={48} start={() => 4} />
    <GenRect x={440} y={605} w={280} start={4} />
    <Countdown scene={scene} seconds={5} x={1540} y={560} tick={TICK} />
  </Bg>
);
const VCard: React.FC<{ q?: number; w?: number; size?: number }> = ({ q, w = 1600, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <Card x={160} y={160} w={w} start={4} style={{ fontSize: size, fontWeight: 700, lineHeight: 1.35, padding: '28px 40px' }}>
      Whole-number sides.{w < 1600 && <br />} Area = <span style={{ color: ERR, fontWeight: 900 }}>4</span> × perimeter.
      <div style={{ opacity: q === undefined ? 1 : ease(f, q, 10) }}>Largest perimeter?</div>
    </Card>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard w={1100} size={52} />
    <GenRect x={420} y={490} w={490} start={4} />
    <Countdown scene={scene} seconds={5} x={1540} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-bounds ----------
const DX = 100;
const X = (n: number) => 260 + (n - 1) * DX;
const Sol1Bounds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  const band = (from: number, to: number, color: string, start: number, op = 0.18) => (
    <div style={{ position: 'absolute', left: X(from) - DX / 2, top: 265, width: (to - from) * DX + DX, height: 150, borderRadius: 14, background: color, opacity: ease(f, start, 12) * op * 1.8 }} />
  );
  const tickColor = (n: number) => {
    if (n <= 6) return ease(f, s(2, 0.4), 10) > 0.5 ? ERR : C.ink;
    if (n >= 13) return ease(f, s(4, 0.45), 10) > 0.5 ? ERR : C.ink;
    return ease(f, s(4, 0.55), 10) > 0.5 ? VIO : C.ink;
  };
  const jump = ease(f, s(2, 0.55), 14);
  const mx = X(3) + (X(7) - X(3)) * jump;
  return (
    <Bg>
      <Eq x={1340} y={150} start={-6} tex={`${a}${b} = 6${a} + 6${b}`} size={60} />
      <div style={{ position: 'absolute', left: 230, top: 323, width: 1460, height: 6, borderRadius: 3, background: C.muted }} />
      {band(1, 6, '#8a91a0', s(1, 0.5), 0.12)}
      {band(1, 6, ERR, s(2, 0.4), 0.14)}
      {band(13, 15, ERR, s(4, 0.45), 0.14)}
      {band(7, 12, VIO, s(4, 0.55), 0.14)}
      {range(15).map((k) => (
        <div key={k} style={{ position: 'absolute', left: X(k + 1) - DX / 2, top: 343, width: DX, textAlign: 'center', fontSize: 48, fontWeight: 800, color: tickColor(k + 1) }}>
          {k + 1}
        </div>
      ))}
      <Strike x={X(1) - 20} y={317} w={X(6) - X(1) + 40} start={s(2, 0.45)} />
      <Strike x={X(13) - 20} y={317} w={X(15) - X(13) + 40} start={s(4, 0.5)} />
      <div style={{ position: 'absolute', left: mx - 70, top: 170, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 24px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, s(0, 0.3), 10) }}>
        <i>a</i> {jump > 0.5 ? '≥ 7' : '= ?'}
      </div>
      <Eq x={960} y={420} center start={s(4, 0.7)} tex={`7 \\le ${a} \\le 12`} size={60} />
      <Eq x={160} y={540} start={s(1, 0.5)} tex={`${a} \\le 6 \\Rightarrow ${a}${b} \\le 6${b}`} size={56} />
      <Eq x={160} y={660} start={s(2, 0.3)} tex={`6${a} + 6${b} > 6${b}`} size={56} />
      <Tag x={560} y={662} start={s(2, 0.45)} color={ERR} size={48}><i>ab</i> too small</Tag>
      <Eq x={940} y={520} start={s(3, 0.25)} tex={`6${a} \\le 6${b}`} size={56} />
      <Eq x={940} y={620} start={s(3, 0.55)} tex={`6${a} + 6${b} \\le 6${b} + 6${b} = 12${b}`} size={56} />
      <Eq x={940} y={730} start={s(4, 0.3)} tex={`${a}${b} \\le 12${b} \\Rightarrow ${a} \\le 12`} size={56} />
    </Bg>
  );
};

// ---------- sol1-table ----------
const TY = (i: number) => 185 + i * 92;
const ROWS: { a: number; tex: string; b?: number; per?: number }[] = [
  { a: 7, tex: '42 / 1', b: 42, per: 98 },
  { a: 8, tex: '48 / 2', b: 24, per: 64 },
  { a: 9, tex: '54 / 3', b: 18, per: 54 },
  { a: 10, tex: '60 / 4', b: 15, per: 50 },
  { a: 11, tex: '66 / 5' },
  { a: 12, tex: '72 / 6', b: 12, per: 48 },
];
const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const times = [
    wf(scene, 2, 'seven'),
    wf(scene, 2, 'eight'),
    wf(scene, 3, 'nine'),
    wf(scene, 3, 'ten'),
    wf(scene, 4, 'eleven'),
    wf(scene, 4, 'twelve'),
  ];
  return (
    <Bg>
      <Eq x={120} y={190} start={wf(scene, 0, 'take')} tex={`${a}${b} - 6${b} = 6${a}`} size={64} />
      <Eq x={120} y={310} start={wf(scene, 0, 'equals')} tex={`${b}(${a} - 6) = 6${a}`} size={64} />
      <Box x={100} y={430} w={430} h={220} start={wf(scene, 1, 'so')} stroke={OK} sw={6} r={20} />
      <Eq x={140} y={455} start={wf(scene, 1, 'b is')} tex={`${b} = \\dfrac{6${a}}{${a} - 6}`} size={68} />
      <Vis a={wf(scene, 1, 'try')}>
        <div style={{ position: 'absolute', left: 930, top: 105, fontSize: 52, fontWeight: 800, color: VIO }}><i>a</i></div>
        <div style={{ position: 'absolute', left: 1060, top: 105, fontSize: 48, fontWeight: 800, color: C.muted }}>6<i>a</i> ÷ (<i>a</i> − 6)</div>
        <div style={{ position: 'absolute', left: 1590, top: 105, fontSize: 52, fontWeight: 800, color: GRN }}><i>b</i></div>
        <div style={{ position: 'absolute', left: 900, top: 172, width: 940, height: 4, background: C.line }} />
        {range(6).map((i) => (
          <div key={i} style={{ position: 'absolute', left: 930, top: TY(i) + 16, fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(f, wf(scene, 1, 'seven') + 3 * i, 8) }}>{7 + i}</div>
        ))}
      </Vis>
      {ROWS.map((r, i) => (
        <div key={i} style={{ opacity: ease(f, times[i], 10) }}>
          <div style={{ position: 'absolute', left: 1060, top: TY(i) + 10 }}>
            <Tex tex={r.tex} size={56} color={r.b ? C.ink : ERR} />
          </div>
          {r.b ? (
            <>
              <div style={{ position: 'absolute', left: 1590, top: TY(i) + 14, fontSize: 56, fontWeight: 900, color: GRN }}>{r.b}</div>
              <MarkIcon ok x={1740} y={TY(i) + 26} size={54} start={times[i] + 6} />
            </>
          ) : (
            <div style={{ position: 'absolute', left: 1330, top: TY(i) + 14, display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, fontWeight: 800, color: ERR, whiteSpace: 'nowrap', opacity: ease(f, wf(scene, 4, 'not'), 8) }}>
              <MarkIcon ok={false} size={54} start={wf(scene, 4, 'not')} />
              not whole
            </div>
          )}
        </div>
      ))}
    </Bg>
  );
};

// ---------- sol1-perims ----------
const Sol1Perims: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bAt: Record<number, number> = {
    12: wf(scene, 0, 'forty eight'),
    10: wf(scene, 0, 'fifty'),
    9: wf(scene, 0, 'fifty four'),
    8: wf(scene, 1, 'sixty four'),
    7: wf(scene, 2, 'ninety eight'),
  };
  const seven = wf(scene, 1, 'seven');
  const sum = wf(scene, 1, 'forty nine');
  const dbl = wf(scene, 1, 'double');
  const check = scene.lines[3].from;
  const reveal = wf(scene, 2, 'ninety eight');
  return (
    <Bg>
      <div style={{ position: 'absolute', left: 0, top: 40 }}>
      <div style={{ position: 'absolute', left: 190, top: 105, fontSize: 52, fontWeight: 800, color: VIO }}><i>a</i></div>
      <div style={{ position: 'absolute', left: 370, top: 105, fontSize: 52, fontWeight: 800, color: GRN }}><i>b</i></div>
      <div style={{ position: 'absolute', left: 560, top: 105, fontSize: 48, fontWeight: 800, color: AMB }}>perimeter</div>
      <div style={{ position: 'absolute', left: 120, top: 172, width: 720, height: 4, background: C.line }} />
      <Box x={130} y={TY(0) - 2} w={700} h={86} start={seven} stroke={OK} sw={6} r={16} fill="rgba(33,196,93,0.12)" />
      {ROWS.map((r, i) => (
        <div key={i} style={{ opacity: r.b ? 1 : 0.4 }}>
          <div style={{ position: 'absolute', left: 190, top: TY(i) + 8, fontSize: 56, fontWeight: 900, color: VIO }}>{r.a}</div>
          <div style={{ position: 'absolute', left: 370, top: TY(i) + 8, fontSize: 56, fontWeight: 900, color: r.b ? GRN : ERR, whiteSpace: 'nowrap' }}>{r.b ?? 'not whole'}</div>
          {r.per && <div style={{ position: 'absolute', left: 620, top: TY(i) + 8, fontSize: 56, fontWeight: 900, color: AMB, opacity: ease(f, bAt[r.a], 8) }}>{r.per}</div>}
        </div>
      ))}
      </div>
      <Vis b={check - 8}>
        <Eq x={1050} y={480} start={sum - 16} tex={'7 + 42 = 49'} size={72} />
        <Eq x={1050} y={610} start={dbl} tex={'2 \\times 49'} size={72} color={AMB} />
        <Eq x={1300} y={610} start={reveal} tex={'= 98'} size={72} color={AMB} />
      </Vis>
      <Confetti x={1360} y={260} start={reveal} seed={31} />
      <Badge x={1360} y={260} start={reveal} text="98 · Choice D" w={700} h={160} size={72} />
      <Chime at={lineEnd(scene, 2)} />
      <Box x={1020} y={440} w={720} h={120} start={check} fill={AREA_FILL} stroke={AMB} sw={8} />
      <Lbl x={1380} y={600} start={check + 6} size={52} color={GRN}>42</Lbl>
      <Lbl x={975} y={500} start={check + 6} size={52} color={VIO}>7</Lbl>
      <Eq x={1020} y={650} start={wf(scene, 3, 'area')} tex={'\\text{Area} = 7 \\times 42 = 294'} size={56} color={BLU} />
      <Eq x={1020} y={750} start={wf(scene, 3, 'three times')} tex={'3 \\times 98 = 294'} size={56} color={AMB} />
      <MarkIcon ok x={1500} y={752} size={56} start={wf(scene, 3, 'two hundred', 1)} />
    </Bg>
  );
};

// ---------- sol2 ----------
const FX = 140;
const FY = 220;
const U = 40;
const Sol2: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  return (
    <Bg>
      <Eq x={920} y={150} start={-6} tex={`${a}${b} = 6${a} + 6${b}`} size={56} />
      <Box x={FX} y={FY} w={15 * U} h={10 * U} start={s(0, 0.15)} fill={AREA_FILL} stroke={BLU} sw={7} grid={U} />
      <Lbl x={FX + 7.5 * U} y={FY + 10 * U + 46} start={s(0, 0.5)} color={GRN} size={60}><i>b</i></Lbl>
      <Lbl x={FX - 44} y={FY + 5 * U} start={s(0, 0.35)} color={VIO} size={60}><i>a</i></Lbl>
      <Tag x={140} y={724} start={s(0, 0.75)} color={VIO} size={48}><i>a</i>, <i>b</i> ≥ 7</Tag>
      {/* bottom strip */}
      <Box x={FX} y={FY + 4 * U} w={15 * U} h={6 * U} start={s(1, 0.3)} fill={STRIP} stroke={AMB} sw={5} />
      <Lbl x={FX + 15 * U + 28} y={FY + 7 * U} start={s(1, 0.5)} color={AMB} size={56}>6</Lbl>
      <Lbl x={FX + 11 * U} y={FY + 7 * U} start={s(1, 0.7)} color={AMB} size={60}>6<i>b</i></Lbl>
      {/* left strip */}
      <Box x={FX} y={FY} w={6 * U} h={10 * U} start={s(2, 0.3)} fill={STRIP} stroke={AMB} sw={5} />
      <Lbl x={FX + 3 * U} y={FY - 26} start={s(2, 0.5)} color={AMB} size={56}>6</Lbl>
      <Lbl x={FX + 3 * U} y={FY + 2 * U} start={s(2, 0.7)} color={AMB} size={60}>6<i>a</i></Lbl>
      {/* overlap */}
      <Box x={FX} y={FY + 4 * U} w={6 * U} h={6 * U} start={s(3, 0.3)} fill={STRIP2} stroke={AMB} sw={6} />
      <Lbl x={FX + 3 * U} y={FY + 7 * U} start={s(3, 0.45)} size={48}><span style={{ color: '#fff', textShadow: '0 0 6px rgba(0,0,0,0.5)' }}>6 × 6</span></Lbl>
      <Tag x={430} y={724} start={s(3, 0.6)} color={AMB} size={48}>counted twice</Tag>
      {/* unshaded corner */}
      <Box x={FX + 6 * U} y={FY} w={9 * U} h={4 * U} start={s(5, 0.2)} stroke={VIO} sw={6} dashed fill="rgba(255,255,255,0.85)" />
      <Lbl x={FX + 10.5 * U} y={FY - 26} start={s(5, 0.35)} color={GRN} size={52}><i>b</i> − 6</Lbl>
      <Lbl x={FX + 15 * U + 85} y={FY + 2 * U} start={s(5, 0.45)} color={VIO} size={52}><i>a</i> − 6</Lbl>
      <Lbl x={FX + 10.5 * U} y={FY + 2 * U} start={s(5, 0.65)} color={C.ink} size={84}>36</Lbl>
      {/* rows */}
      <Eq x={920} y={240} start={s(1, 0.3)} tex={`\\text{Bottom strip} = 6${b}`} size={56} color={AMB} />
      <Eq x={920} y={330} start={s(2, 0.3)} tex={`\\text{Left strip} = 6${a}`} size={56} color={AMB} />
      <Eq x={920} y={420} start={s(3, 0.35)} tex={'\\text{Overlap} = 6 \\times 6 = 36'} size={56} color={AMB} />
      <Eq x={920} y={520} start={s(4, 0.2)} tex={`\\text{L-shape} = 6${a} + 6${b} - 36`} size={56} />
      <Eq x={920} y={610} start={s(4, 0.6)} tex={`= ${a}${b} - 36`} size={56} />
      <Eq x={920} y={720} start={s(5, 0.5)} tex={`${a}${b} - (${a}${b} - 36) = 36`} size={56} color={VIO} />
    </Bg>
  );
};

// ---------- sol2-pairs ----------
const Sol2Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const listAt = [wf(scene, 2, 'one'), wf(scene, 2, 'two'), wf(scene, 2, 'three'), wf(scene, 2, 'four'), wf(scene, 2, 'six times')];
  const tip = scene.lines[6].from;
  const sum37 = wf(scene, 4, 'thirty seven');
  const sum20 = wf(scene, 4, 'twenty');
  const sumAt = [sum37, sum20, sum20 + 12, sum20 + 16, sum20 + 20];
  const tl = (w: number, h: number) => Math.min(760 / w, 300 / h);
  const tilings: [number, number][] = [[6, 6], ...PAIRS.map(([p, q]): [number, number] => [q, p])];
  const tTimes = [wf(scene, 1, 'list'), ...listAt];
  const l3 = scene.lines[3].from;
  const l4 = scene.lines[4].from;
  const l5 = scene.lines[5].from;
  return (
    <Bg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 145, textAlign: 'center', ...fadeUp(f, wf(scene, 0, 'a')) }}>
        <span style={{ display: 'inline-block', border: `7px solid ${OK}`, borderRadius: 24, padding: '8px 36px', background: C.card }}>
          <Tex tex={`(${a} - 6)(${b} - 6) = 36`} size={80} />
        </span>
      </div>
      <Vis b={tip - 8}>
        <Tag x={960} y={320} center start={wf(scene, 1, 'positive') - 10} color={OK} size={48}>both positive: <i>a</i>, <i>b</i> ≥ 7</Tag>
        {PAIRS.map(([p, q], i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: 180, top: 420 + i * 82, fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, listAt[i], 8), color: i === 0 && f >= l5 ? OK : C.ink }}>
              {p} × {q}
            </div>
            <div style={{ position: 'absolute', left: 470, top: 420 + i * 82, fontSize: i < 2 ? 56 : 48, fontWeight: 900, whiteSpace: 'nowrap', color: i === 0 ? OK : C.muted, opacity: ease(f, sumAt[i], 8) }}>
              sum {p + q}
            </div>
          </div>
        ))}
        <Vis b={l3 - 8}>
          {tilings.map(([w, h], i) => (
            <Box key={i} x={1040} y={750 - h * tl(w, h)} w={w * tl(w, h)} h={h * tl(w, h)} start={tTimes[i]} end={i < 5 ? tTimes[i + 1] : undefined} fill={AREA_FILL} stroke={BLU} sw={4} grid={tl(w, h)} r={2} />
          ))}
        </Vis>
        <Vis b={l5 - 8}>
          <Eq x={880} y={470} start={wf(scene, 3, 'plus six')} tex={'\\text{sides} = \\text{each number} + 6'} size={60} />
          <Eq x={880} y={600} start={wf(scene, 3, 'biggest')} tex={'\\text{perimeter} = 2 \\times (\\text{sum} + 12)'} size={60} color={AMB} />
          <Box x={160} y={420} w={520} h={78} start={l4 + 4} stroke={OK} sw={6} r={16} />
        </Vis>
        <Vis a={l5}>
          <Box x={160} y={420} w={520} h={78} start={l5} stroke={OK} sw={6} r={16} />
          <Eq x={920} y={430} start={wf(scene, 5, 'add')} tex={'1 + 6 = 7'} size={72} />
          <Eq x={920} y={550} start={wf(scene, 5, 'thirty six')} tex={'36 + 6 = 42'} size={72} />
          <Eq x={920} y={680} start={wf(scene, 5, 'ninety eight')} tex={'2 \\times (7 + 42) = 98'} size={64} color={AMB} />
          <MarkIcon ok x={1600} y={682} size={64} start={wf(scene, 5, 'again')} />
        </Vis>
      </Vis>
      {/* tip */}
      <Card x={160} y={430} w={1600} start={tip} style={{ textAlign: 'center', padding: '28px 30px' }}>
        <Tex tex={`${a}${b} = (\\text{number}) \\cdot ${a} + (\\text{number}) \\cdot ${b}`} size={62} />
      </Card>
      <Tag x={960} y={640} center start={wf(scene, 6, 'fill')} color={OK} size={60}>fill in the corner</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const TL: [string, number][] = [['12 × 12', 48], ['10 × 15', 50], ['9 × 18', 54], ['8 × 24', 64], ['7 × 42', 98]];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const from = (l: number) => scene.lines[l].from;
  const win = (l: number, children: React.ReactNode) => <Vis a={from(l) - 4} b={l < 4 ? from(l + 1) - 8 : undefined}>{children}</Vis>;
  const g12 = wf(scene, 0, 'twelve by');
  const g10 = wf(scene, 0, 'ten by');
  const started = wf(scene, 2, 'started');
  const back = wf(scene, 2, 'missed');
  const hidden = f >= started - 4 && f < back;
  const glow = (i: number) => {
    if (f >= from(3)) return false;
    if (f >= from(2)) return hidden ? i === 3 : i === 4 && f >= back;
    return (i === 0 && f >= g12) || (i === 1 && f >= g10);
  };
  return (
    <Bg>
      <Vis b={from(4) - 8}>
        <div style={{ position: 'absolute', left: 1330, top: 150, width: 520, display: 'flex', justifyContent: 'space-between', fontSize: 48, fontWeight: 800, color: C.muted }}>
          <span>rectangle</span>
          <span style={{ color: AMB }}>perimeter</span>
        </div>
        {TL.map(([r, p], i) => (
          <div key={i} style={{ position: 'absolute', left: 1310, top: 230 + i * 100, width: 560, boxSizing: 'border-box', padding: '4px 26px', borderRadius: 18, display: 'flex', justifyContent: 'space-between', fontSize: 56, fontWeight: 900, border: `5px solid ${glow(i) ? OK : 'transparent'}`, background: glow(i) ? 'rgba(33,196,93,0.12)' : 'transparent', opacity: i === 4 && hidden ? 0 : 1 }}>
            <span>{r}</span>
            <span style={{ color: AMB }}>{p}</span>
          </div>
        ))}
      </Vis>
      {win(0, (
        <>
          <ChoiceChip x={160} y={220} letter="A" value={48} start={wf(scene, 0, 'forty eight')} size={96} />
          <Say x={520} y={250} start={g12} size={64}>12 × 12 square</Say>
          <ChoiceChip x={160} y={420} letter="B" value={50} start={wf(scene, 0, 'fifty')} size={96} />
          <Say x={520} y={450} start={g10} size={64}>10 × 15</Say>
        </>
      ))}
      {win(1, (
        <>
          <ChoiceChip x={160} y={220} letter="A" value={48} start={from(1) - 4} size={96} />
          <ChoiceChip x={160} y={420} letter="B" value={50} start={from(1) - 4} size={96} />
          <Say x={520} y={250} start={wf(scene, 1, 'really work')} size={64} color={OK}>they work ✓</Say>
          <Tag x={520} y={450} start={wf(scene, 1, 'smallest')} color={ERR} size={60}>but smallest</Tag>
          <Say x={160} y={640} start={wf(scene, 1, 'largest')} size={64}>We want the LARGEST.</Say>
        </>
      ))}
      {win(2, (
        <>
          <ChoiceChip x={160} y={220} letter="C" value={64} start={wf(scene, 2, 'sixty four')} size={96} />
          <Tag x={160} y={450} start={started} color={VIO} size={60}>start at <i>a</i> = 8 …</Tag>
          <Say x={160} y={600} start={back} size={64} color={ERR}>…and 7 × 42 is missed</Say>
        </>
      ))}
      {win(3, (
        <>
          <ChoiceChip x={160} y={220} letter="E" value={104} start={wf(scene, 3, 'choice')} size={96} />
          <Eq x={160} y={460} start={wf(scene, 3, 'fifty two')} tex={'\\text{sides add to } 104 \\div 2 = 52'} size={68} />
          <Eq x={160} y={610} start={wf(scene, 3, 'area')} tex={'\\text{area} = 3 \\times 104 = 312'} size={68} color={BLU} />
        </>
      ))}
      {win(4, (
        <>
          <Say x={960} y={180} center start={from(4)} size={60} color={C.muted}>two sides that add to 52</Say>
          <div style={{ position: 'absolute', left: 200, top: 520, width: 1520, height: 8, borderRadius: 4, background: C.muted }} />
          {([[400, 6 * 46, '6 × 46', wf(scene, 4, 'six')], [1520, 7 * 45, '7 × 45', wf(scene, 4, 'seven')]] as [number, number, string, number][]).map(([x, v, t, s]) => (
            <div key={t} style={{ opacity: ease(f, s, 10) }}>
              <Say x={x} y={320} center start={s} size={72}>{t}</Say>
              <div style={{ position: 'absolute', left: x - 18, top: 506, width: 36, height: 36, borderRadius: 18, background: BLU }} />
            </div>
          ))}
          <Say x={400} y={420} center start={wf(scene, 4, 'two hundred')} size={72} color={BLU}>276</Say>
          <Say x={1520} y={420} center start={wf(scene, 4, 'three hundred')} size={72} color={BLU}>315</Say>
          <Say x={960} y={420} center start={from(4) + 8} size={72} color={ERR}>312</Say>
          <MarkIcon ok={false} x={925} y={489} size={70} start={wf(scene, 4, 'nothing')} />
          <Say x={400} y={580} center start={wf(scene, 4, 'small')} size={56} color={ERR}>too small</Say>
          <Say x={1520} y={580} center start={wf(scene, 4, 'big')} size={56} color={ERR}>too big</Say>
          <Tag x={960} y={720} center start={wf(scene, 4, 'big') + 10} color={OK} size={52}>closer sides → even more area</Tag>
        </>
      ))}
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard q={scene.lines[1].from} />
    <GenRect x={715} y={480} w={490} start={6} />
  </Bg>
);

// ---------- variant-answer ----------
const VX = 120;
const VY = 260;
const VU = 25;
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vp: [number, number][] = [[1, 64], [2, 32], [4, 16], [8, 8]];
  const corner = wf(scene, 1, 'corner');
  const pos = wf(scene, 2, 'positive');
  const big = wf(scene, 2, 'biggest');
  const reveal = wf(scene, 4, 'sixty two') - 4;
  const strips = wf(scene, 0, 'strips');
  return (
    <Bg>
      <Box x={VX} y={VY} w={24 * VU} h={12 * VU} start={-6} fill={AREA_FILL} stroke={BLU} sw={7} />
      <Lbl x={VX + 12 * VU} y={VY + 12 * VU + 44} start={-6} color={GRN} size={56}><i>b</i></Lbl>
      <Lbl x={VX - 40} y={VY + 6 * VU} start={-6} color={VIO} size={56}><i>a</i></Lbl>
      <Box x={VX} y={VY + 4 * VU} w={24 * VU} h={8 * VU} start={strips} fill={STRIP} stroke={AMB} sw={5} />
      <Box x={VX} y={VY} w={8 * VU} h={12 * VU} start={strips + 8} fill={STRIP} stroke={AMB} sw={5} />
      <Lbl x={VX + 24 * VU + 30} y={VY + 8 * VU} start={wf(scene, 0, 'eight wide')} color={AMB} size={56}>8</Lbl>
      <Lbl x={VX + 4 * VU} y={VY - 28} start={wf(scene, 0, 'eight wide')} color={AMB} size={56}>8</Lbl>
      <Box x={VX} y={VY + 4 * VU} w={8 * VU} h={8 * VU} start={corner} fill={STRIP2} stroke={AMB} sw={6} />
      <Lbl x={VX + 4 * VU} y={VY + 8 * VU} start={corner + 4} size={48}><span style={{ color: '#fff', textShadow: '0 0 6px rgba(0,0,0,0.5)' }}>8 × 8</span></Lbl>
      <Box x={VX + 8 * VU} y={VY} w={16 * VU} h={4 * VU} start={wf(scene, 1, 'minus')} stroke={VIO} sw={6} dashed fill="rgba(255,255,255,0.85)" />
      <Lbl x={VX + 16 * VU} y={VY - 28} start={wf(scene, 1, 'b minus')} color={GRN} size={48}><i>b</i> − 8</Lbl>
      <Lbl x={VX + 24 * VU + 66} y={VY + 2 * VU} start={wf(scene, 1, 'a minus')} color={VIO} size={48}><i>a</i> − 8</Lbl>
      <Lbl x={VX + 16 * VU} y={VY + 2 * VU} start={wf(scene, 1, 'sixty four')} size={72}>64</Lbl>
      <Eq x={880} y={170} start={wf(scene, 0, 'eight a')} tex={`4 \\times (2${a} + 2${b}) = 8${a} + 8${b}`} size={56} color={AMB} />
      <Box x={860} y={290} w={660} h={120} start={wf(scene, 1, 'minus')} stroke={OK} sw={6} r={20} />
      <Eq x={890} y={312} start={wf(scene, 1, 'minus')} tex={`(${a} - 8)(${b} - 8) = 64`} size={60} />
      <Tag x={880} y={435} start={pos} color={OK} size={48}>both positive ✓</Tag>
      {vp.map(([p, q], i) => (
        <div key={i} style={{ position: 'absolute', left: 890, top: 530 + i * 76, fontSize: 54, fontWeight: 800, whiteSpace: 'nowrap', color: i === 0 && f >= big ? OK : C.muted, opacity: ease(f, pos + 8 + 6 * i, 10) }}>
          {p} × {q}
        </div>
      ))}
      <Box x={866} y={526} w={220} h={74} start={big} stroke={OK} sw={5} r={16} />
      <Say x={1130} y={530} start={wf(scene, 2, 'nine')} size={56} color={OK}>→ 9 × 72</Say>
      <Eq x={160} y={660} start={wf(scene, 3, 'nine')} tex={'9 + 72 = 81'} size={68} />
      <Eq x={160} y={770} start={wf(scene, 3, 'double')} tex={'2 \\times 81'} size={68} color={AMB} />
      <Eq x={400} y={770} start={reveal} tex={'= 162'} size={68} color={AMB} />
      <Confetti x={1620} y={650} start={reveal} seed={47} />
      <Badge x={1620} y={650} start={reveal} text="162" w={420} h={170} size={110} />
      <Chime at={lineEnd(scene, 4)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = scene.lines[1].from;
  const win = wf(scene, 1, 'uneven');
  return (
    <Bg>
      <Card x={160} y={140} w={1600} start={4} color={VIO} style={{ textAlign: 'center', padding: '24px 30px' }}>
        <Tex tex={`${a}${b} = (\\text{number}) \\cdot ${a} + (\\text{number}) \\cdot ${b}`} size={62} />
      </Card>
      <Vis b={l1 - 8}>
        <Box x={200} y={360} w={200} h={90} start={wf(scene, 0, 'corner')} fill="rgba(255,255,255,0.85)" stroke={VIO} sw={6} dashed />
        <Say x={440} y={365} start={wf(scene, 0, 'corner')} size={60} color={VIO}>a corner appears</Say>
        <Eq x={200} y={540} start={wf(scene, 0, 'from')} tex={`(${a} - 6)(${b} - 6) = 36`} size={84} color={OK} />
      </Vis>
      <Vis a={l1}>
        {PAIRS.map(([p, q], i) => (
          <div key={i} style={{ position: 'absolute', left: 200, top: 340 + i * 96, fontSize: 60, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, l1 + 4 * i, 8), color: i === 0 && f >= win ? OK : C.ink }}>
              {p} × {q}
          </div>
        ))}
        <Box x={176} y={334} w={260} h={86} start={win} stroke={OK} sw={6} r={43} />
        <Box x={640} y={550} w={1100} h={1100 / 6} start={win + 6} fill={AREA_FILL} stroke={AMB} sw={8} />
        <Say x={1190} y={440} center start={wf(scene, 1, 'wins')} size={64} color={OK}>most uneven → longest way round</Say>
      </Vis>
      <SignOff start={scene.lines[2].from} text="Try area = perimeter next!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-bounds': Sol1Bounds,
  'sol1-table': Sol1Table,
  'sol1-perims': Sol1Perims,
  sol2: Sol2,
  'sol2-pairs': Sol2Pairs,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: a plain a × b rectangle and "Area = 3 × P" ----------
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[<span key="a" style={{ fontSize: 96 }}>The</span>, <span key="b" style={{ color: ERR, fontSize: 96 }}>maximum?</span>]}
  >
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <rect x={120} y={80} width={490} height={280} rx={10} fill="rgba(60,131,246,0.22)" stroke={AMB} strokeWidth={14} />
      <text x={365} y={430} textAnchor="middle" fontSize={76} fontWeight={900} fontStyle="italic" fill={GRN}>b</text>
      <text x={70} y={245} textAnchor="middle" fontSize={76} fontWeight={900} fontStyle="italic" fill={VIO}>a</text>
      <rect x={90} y={460} width={550} height={120} rx={60} fill={C.card} stroke={BLU} strokeWidth={6} />
      <text x={365} y={542} textAnchor="middle" fontSize={68} fontWeight={900} fill={BLU}>
        Area = <tspan fill={AMB}>3</tspan> × P
      </text>
    </svg>
  </ThumbFrame>
);
