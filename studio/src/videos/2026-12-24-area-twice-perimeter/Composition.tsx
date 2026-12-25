import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, AREA_FILL, Badge, BLU, Box, Card, ChoiceChip, ChoiceRow, Chime, Eq, ERR, GRN, Lbl, MarkIcon, OK, Say, SLUG, STRIP, STRIP2, Strike, Tag, TICK, VIO, Vis } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// KaTeX letters: side a = violet, side b = green.
const a = '{\\color{#7b61ff}a}';
const b = '{\\color{#0cc281}b}';
const CH = [2, 3, 4, 5, 6];
const Q = (
  <>
    A rectangle has whole-number side lengths, and its area is 2 times its perimeter. How many rectangles are possible? A square counts. (Turning one sideways doesn’t make a new one.)
  </>
);
const VQ = <>Whole-number sides again. Area = perimeter (the same number). How many rectangles are possible?</>;
const PAIRS: [number, number][] = [[1, 16], [2, 8], [4, 4]];
const FLIPS: [number, number][] = [[8, 2], [16, 1]];
const RECTS: [number, number][] = [[5, 20], [6, 12], [8, 8]];

/** Rotated-copy helper: a w×h rectangle that turns 90° about its centre between frames `from`..`to`. */
const Turner: React.FC<{ cx: number; cy: number; w: number; h: number; from: number; to: number; start: number; color?: string }> = ({ cx, cy, w, h, from, to, start, color = ERR }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  const rot = 90 * ease(f, from, to - from);
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, background: `${color}33`, border: `6px solid ${color}`, borderRadius: 6, boxSizing: 'border-box', opacity: o, transform: `rotate(${rot}deg)` }} />;
};

/** A generic a × b rectangle with side labels; x,y,w,h in px. */
const GenRect: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; labels?: boolean; lsize?: number }> = ({ x, y, w, h, start, end, labels = true, lsize = 64 }) => (
  <>
    <Box x={x} y={y} w={w} h={h} start={start} end={end} fill={AREA_FILL} stroke={AMB} sw={8} />
    {labels && (
      <>
        <Lbl x={x + w / 2} y={y + h + 44} start={start + 4} end={end} color={GRN} size={lsize}><i>b</i></Lbl>
        <Lbl x={x - 44} y={y + h / 2} start={start + 4} end={end} color={VIO} size={lsize}><i>a</i></Lbl>
      </>
    )}
  </>
);

// ---------- intro: the generic 17 : 10 rectangle, an amber dot runs round the edge ----------
const IX = 680;
const IY = 220;
const IW = 560;
const IH = 330;
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  const t = (x: number) => Math.round(L * x);
  const f = useCurrentFrame();
  const wob = Math.sin(f / 9) * 5 * ease(f, t(0.8), 10);
  const per = 2 * (IW + IH);
  const d = (f * 11) % per;
  const px = d < IW ? d : d < IW + IH ? IW : d < 2 * IW + IH ? 2 * IW + IH - d : 0;
  const py = d < IW ? 0 : d < IW + IH ? d - IW : d < 2 * IW + IH ? IH : per - d;
  return (
    <Bg>
      <Box x={IX} y={IY} w={IW} h={IH} start={-12} fill={AREA_FILL} stroke={AMB} sw={8} />
      <Lbl x={IX + IW / 2} y={IY - 40} start={-12} size={60} color={GRN}><i>b</i></Lbl>
      <Lbl x={IX - 44} y={IY + IH / 2} start={-12} size={60} color={VIO}><i>a</i></Lbl>
      <div style={{ position: 'absolute', left: IX + px - 20, top: IY + py - 20, width: 40, height: 40, borderRadius: 20, background: AMB, boxShadow: '0 0 18px rgba(245,159,10,0.7)', opacity: ease(f, 6, 10) }} />
      <Tag x={380} y={640} start={t(0.5)} color={BLU} size={60}>Area</Tag>
      <Tag x={980} y={640} start={t(0.78)} color={AMB} size={60}>2 × Perimeter</Tag>
      <Lbl x={845} y={672} start={t(0.62)} size={110} color={C.muted}><span style={{ display: 'inline-block', transform: `rotate(${wob}deg)` }}>?</span></Lbl>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide = ease(f, at(scene, 2, 0.15), 24);
  const turn = at(scene, 3, 0.25);
  return (
    <Bg>
      <Card x={120} y={140} w={1680} start={0} style={{ fontSize: 54, fontWeight: 600, lineHeight: 1.32, padding: '24px 36px' }}>
        A rectangle has <Mark on={at(scene, 1, 0.25)}>whole-number side lengths</Mark>, and its <Mark on={at(scene, 1, 0.6)}>area is 2 times its perimeter</Mark>. <Mark on={at(scene, 2, 0.05)}>How many rectangles</Mark> are possible? <Mark on={at(scene, 2, 0.6)}>A square counts.</Mark> (Turning one sideways doesn’t make a new one.)
      </Card>
      <ChoiceRow x={470} y={500} items={CH} size={60} start={() => at(scene, 4, 0)} pulse={(i) => at(scene, 4, 0.2 + 0.15 * i)} />
      {/* line 2: a square slides in, with a tick */}
      <div style={{ position: 'absolute', left: -200 + 500 * slide, top: 665, width: 90, height: 90, boxSizing: 'border-box', background: AREA_FILL, border: `6px solid ${OK}`, borderRadius: 6, opacity: slide > 0 ? 1 : 0 }} />
      <MarkIcon ok x={420} y={680} size={64} start={at(scene, 2, 0.75)} />
      {/* line 3: a rectangle turns sideways, "same one" */}
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, turn - 6, 10) }}>
        <Turner cx={960} cy={710} w={170} h={64} from={turn} to={turn + 28} start={turn - 6} color={VIO} />
      </div>
      <Tag x={1100} y={675} start={turn + 30} color={OK} size={52}>= same rectangle</Tag>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  return (
    <Bg>
      <Card x={120} y={150} w={1680} start={-10} style={{ fontSize: 36, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>{Q}</Card>
      <ChoiceRow x={560} y={330} items={CH} size={40} start={() => -10} />
      <GenRect x={200} y={500} w={340} h={200} start={s(0, 0.05)} />
      <Eq x={780} y={470} start={s(0, 0.55)} tex={`\\text{Perimeter} = 2${a} + 2${b}`} size={60} color={AMB} />
      <Eq x={780} y={570} start={s(1, 0.1)} tex={`2 \\times (2${a} + 2${b}) = 4${a} + 4${b}`} size={60} color={AMB} />
      <Box x={760} y={680} w={940} h={110} start={s(1, 0.55)} stroke={OK} sw={6} r={20} />
      <Eq x={790} y={697} start={s(1, 0.6)} tex={`${a} \\times ${b} = 4${a} + 4${b}`} size={64} />
    </Bg>
  );
};

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{Q}</Card>
    <ChoiceRow x={110} y={600} items={CH} size={44} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={160} w={1020} start={0} style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{VQ}</Card>
    <GenRect x={300} y={600} w={340} h={200} start={4} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-bounds ----------
const DX = 72;
const X = (n: number) => 130 + (n - 1) * DX;
const Sol1Bounds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  const band = (from: number, to: number, color: string, start: number, op: number, end = 1e9) => (
    <div style={{ position: 'absolute', left: X(from) - DX / 2, top: 470, width: (to - from) * DX + DX, height: 150, borderRadius: 14, background: color, opacity: ease(f, start, 12) * (1 - ease(f, end, 12)) * op }} />
  );
  const tickColor = (n: number) => {
    if (n <= 4) return ease(f, s(2, 0.4), 10) > 0.5 ? ERR : C.ink;
    if (n >= 9) return ease(f, s(4, 0.45), 10) > 0.5 ? ERR : C.ink;
    return ease(f, s(4, 0.55), 10) > 0.5 ? VIO : C.ink;
  };
  const jump = ease(f, s(2, 0.55), 14);
  const mx = X(3) + (X(5) - X(3)) * jump;
  return (
    <Bg>
      <Eq x={1020} y={150} start={-6} tex={`${a}${b} = 4${a} + 4${b}`} size={60} />
      <div style={{ position: 'absolute', left: 110, top: 528, width: 850, height: 6, borderRadius: 3, background: C.muted }} />
      {band(1, 4, '#8a91a0', s(1, 0.5), 0.12, s(2, 0.4))}
      {band(1, 4, ERR, s(2, 0.4), 0.14)}
      {band(9, 12, ERR, s(4, 0.45), 0.14)}
      {band(5, 8, VIO, s(4, 0.55), 0.14)}
      {range(12).map((k) => (
        <div key={k} style={{ position: 'absolute', left: X(k + 1) - DX / 2, top: 548, width: DX, textAlign: 'center', fontSize: 48, fontWeight: 800, color: tickColor(k + 1) }}>
          {k + 1}
        </div>
      ))}
      <Strike x={X(1) - 20} y={522} w={X(4) - X(1) + 40} start={s(2, 0.45)} />
      <Strike x={X(9) - 20} y={522} w={X(12) - X(9) + 40} start={s(4, 0.5)} />
      <div style={{ position: 'absolute', left: mx - 70, top: 380, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 24px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, s(0, 0.3), 10) }}>
        <i>a</i> {jump > 0.5 ? '≥ 5' : '= ?'}
      </div>
      <Eq x={455} y={640} start={s(4, 0.7)} tex={`5 \\le ${a} \\le 8`} size={60} />
      <Eq x={1020} y={250} start={s(1, 0.5)} tex={`${a} \\le 4 \\Rightarrow ${a}${b} \\le 4${b}`} size={56} />
      <Eq x={1020} y={350} start={s(2, 0.3)} tex={`4${a} + 4${b} > 4${b}`} size={56} />
      <Tag x={1600} y={250} start={s(2, 0.45)} color={ERR} size={44}>too small</Tag>
      <Eq x={1020} y={450} start={s(3, 0.25)} tex={`4${a} \\le 4${b}`} size={56} />
      <Eq x={1020} y={550} start={s(3, 0.55)} tex={`4${a} + 4${b} \\le 4${b} + 4${b} = 8${b}`} size={56} />
      <Eq x={1020} y={690} start={s(4, 0.3)} tex={`${a}${b} \\le 8${b} \\Rightarrow ${a} \\le 8`} size={56} />
    </Bg>
  );
};

// ---------- sol1-table ----------
const TY = (i: number) => 170 + i * 100;
const CU = 28; // px per unit for the to-scale check rectangles
const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  const rows: { a: number; tex: string; b?: number; at: number; bad?: boolean }[] = [
    { a: 5, tex: '20 / 1', b: 20, at: s(2, 0.15) },
    { a: 6, tex: '24 / 2', b: 12, at: s(2, 0.6) },
    { a: 7, tex: '28 / 3', at: s(3, 0.0), bad: true },
    { a: 8, tex: '32 / 4', b: 8, at: s(3, 0.5) },
  ];
  const dim = 1 - ease(f, s(4, 0.0), 8) * (1 - ease(f, s(6, 0.0), 12));
  const pulse = ease(f, s(6, 0.55), 8) * (1 - ease(f, s(6, 0.55) + 10, 16));
  const ans = s(6, 0.84);
  return (
    <Bg>
      {/* left: algebra */}
      <Vis b={s(4, 0.0)}>
        <Eq x={120} y={170} start={s(0, 0.45)} tex={`${a}${b} - 4${b} = 4${a}`} size={60} />
        <Eq x={120} y={270} start={s(0, 0.8)} tex={`(${a} - 4)${b} = 4${a}`} size={60} />
        <Box x={100} y={380} w={800} h={210} start={s(1, 0.1)} stroke={OK} sw={6} r={20} />
        <Eq x={130} y={405} start={s(1, 0.12)} tex={`${b} = \\dfrac{4${a}}{${a} - 4}`} size={64} />
      </Vis>
      {/* check card: 5 by 20, to scale */}
      <Vis a={s(4, 0.0)} b={s(5, 0.0)}>
        <Box x={120} y={170} w={5 * CU * 4} h={20 * CU / 4} start={s(4, 0.0)} fill={AREA_FILL} stroke={AMB} sw={8} />
        <Lbl x={120 + 10 * CU} y={170 + 5 * CU / 2 * 2 + 50} start={s(4, 0.05)} size={52}><span style={{ color: VIO }}>5</span> × <span style={{ color: GRN }}>20</span> (to scale)</Lbl>
        <Eq x={120} y={400} start={s(4, 0.3)} tex={'\\text{Area} = 5 \\times 20 = 100'} size={56} color={BLU} />
        <Eq x={120} y={490} start={s(4, 0.5)} tex={'\\text{Perimeter} = 5 + 20 + 5 + 20 = 50'} size={56} color={AMB} />
        <Eq x={120} y={580} start={s(4, 0.75)} tex={'2 \\times 50 = 100'} size={56} color={AMB} />
        <MarkIcon ok x={640} y={590} size={56} start={s(4, 0.85)} />
      </Vis>
      {/* check card: the 8 by 8 square */}
      <Vis a={s(5, 0.0)} b={s(6, 0.0)}>
        <Box x={120} y={190} w={8 * CU} h={8 * CU} start={s(5, 0.0)} fill={AREA_FILL} stroke={OK} sw={8} />
        <Lbl x={120 + 4 * CU} y={190 + 8 * CU + 50} start={s(5, 0.05)} size={52}>8 × 8</Lbl>
        <MarkIcon ok x={420} y={270} size={70} start={s(5, 0.35)} />
        <Tag x={520} y={275} start={s(5, 0.55)} color={OK} size={48}>a square is a rectangle</Tag>
      </Vis>
      {/* table */}
      <div style={{ opacity: dim }}>
        <Vis a={s(1, 0.4)}>
          <div style={{ position: 'absolute', left: 930, top: 110, fontSize: 44, fontWeight: 800 }}>
            <span style={{ color: VIO }}><i>a</i></span>
          </div>
          <div style={{ position: 'absolute', left: 1060, top: 112, fontSize: 40, fontWeight: 800, color: C.muted }}>4<i>a</i> ÷ (<i>a</i> − 4)</div>
          <div style={{ position: 'absolute', left: 1590, top: 110, fontSize: 44, fontWeight: 800, color: GRN }}><i>b</i></div>
          <div style={{ position: 'absolute', left: 900, top: 164, width: 940, height: 4, background: C.line }} />
          {range(4).map((i) => (
            <div key={i} style={{ position: 'absolute', left: 930, top: TY(i) + 22, fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(f, s(1, 0.55 + 0.05 * i), 8) }}>{5 + i}</div>
          ))}
        </Vis>
        {rows.map((r, i) => {
          const on = ease(f, r.at, 10);
          const isLast = i === 3;
          const glow = pulse * 0.5;
          return (
            <div key={i} style={{ opacity: on, transform: `translateX(${(1 - on) * 30}px)` }}>
              <div style={{ position: 'absolute', left: 1060, top: TY(i) + 6, color: r.bad ? ERR : C.ink }}>
                <Tex tex={r.tex} size={52} color={r.bad ? ERR : C.ink} />
              </div>
              {r.bad ? (
                <div style={{ position: 'absolute', left: 1330, top: TY(i) + 14, display: 'flex', alignItems: 'center', gap: 14, fontSize: 46, fontWeight: 800, color: ERR, whiteSpace: 'nowrap' }}>
                  <MarkIcon ok={false} size={54} start={r.at} />
                  not whole
                </div>
              ) : (
                <>
                  <div style={{ position: 'absolute', left: 1590, top: TY(i) + 18, fontSize: 56, fontWeight: 900, color: GRN, background: `rgba(33,196,93,${glow})`, borderRadius: 16, padding: '0 10px', margin: '0 -10px' }}>{r.b}</div>
                  <MarkIcon ok x={1740} y={TY(i) + 22} size={54} start={r.at + 4} />
                </>
              )}
              {isLast && (
                <>
                  <Box x={900} y={TY(i) - 6} w={950} h={94} start={s(6, 0.0)} stroke={OK} sw={5} r={16} />
                  <Tag x={960} y={TY(3) + 110} start={s(6, 0.1)} color={OK} size={44}>square = rectangle</Tag>
                </>
              )}
            </div>
          );
        })}
      </div>
      <Confetti x={480} y={430} start={ans} seed={31} />
      <Badge x={480} y={430} start={s(6, 0.1)} text="3 rectangles · B" w={680} h={170} size={64} />
      <Chime at={ans} />
    </Bg>
  );
};

// ---------- sol2 ----------
const FX = 140;
const FY = 260;
const U = 50;
const Sol2: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  return (
    <Bg>
      <Eq x={920} y={150} start={-6} tex={`${a}${b} = 4${a} + 4${b}`} size={56} />
      <Box x={FX} y={FY} w={12 * U} h={6 * U} start={s(0, 0.15)} fill={AREA_FILL} stroke={BLU} sw={7} grid={U} />
      <Lbl x={FX + 6 * U} y={FY + 6 * U + 46} start={s(0, 0.5)} color={GRN} size={60}><i>b</i></Lbl>
      <Lbl x={FX - 44} y={FY + 3 * U} start={s(0, 0.35)} color={VIO} size={60}><i>a</i></Lbl>
      <Tag x={140} y={700} start={s(0, 0.75)} color={VIO} size={44}><i>a</i>, <i>b</i> ≥ 5</Tag>
      {/* bottom strip */}
      <Box x={FX} y={FY + 2 * U} w={12 * U} h={4 * U} start={s(1, 0.3)} fill={STRIP} stroke={AMB} sw={5} />
      <Lbl x={FX + 12 * U + 28} y={FY + 4 * U} start={s(1, 0.5)} color={AMB} size={56}>4</Lbl>
      <Lbl x={FX + 9 * U} y={FY + 4 * U} start={s(1, 0.7)} end={s(3, 0.3)} color={AMB} size={60}>4<i>b</i></Lbl>
      {/* left strip */}
      <Box x={FX} y={FY} w={4 * U} h={6 * U} start={s(2, 0.3)} fill={STRIP} stroke={AMB} sw={5} />
      <Lbl x={FX + 2 * U} y={FY - 26} start={s(2, 0.5)} color={AMB} size={56}>4</Lbl>
      <Lbl x={FX + 2 * U} y={FY + U} start={s(2, 0.7)} end={s(3, 0.3)} color={AMB} size={60}>4<i>a</i></Lbl>
      {/* overlap */}
      <Box x={FX} y={FY + 2 * U} w={4 * U} h={4 * U} start={s(3, 0.3)} fill={STRIP2} stroke={AMB} sw={6} />
      <Lbl x={FX + 2 * U} y={FY + 4 * U} start={s(3, 0.45)} size={48}><span style={{ color: '#fff', textShadow: '0 0 6px rgba(0,0,0,0.5)' }}>4 × 4</span></Lbl>
      <Tag x={430} y={700} start={s(3, 0.6)} color={AMB} size={44}>counted twice</Tag>
      {/* unshaded corner */}
      <Box x={FX + 4 * U} y={FY} w={8 * U} h={2 * U} start={s(5, 0.2)} stroke={VIO} sw={6} dashed fill="rgba(255,255,255,0.85)" />
      <Lbl x={FX + 8 * U} y={FY - 26} start={s(5, 0.35)} color={GRN} size={52}><i>b</i> − 4</Lbl>
      <Lbl x={FX + 12 * U + 95} y={FY + U} start={s(5, 0.45)} color={VIO} size={52}><i>a</i> − 4</Lbl>
      <Lbl x={FX + 8 * U} y={FY + U} start={s(5, 0.65)} color={C.ink} size={72}>16</Lbl>
      {/* rows */}
      <Eq x={920} y={240} start={s(1, 0.3)} tex={`\\text{Bottom strip} = 4${b}`} size={52} color={AMB} />
      <Eq x={920} y={330} start={s(2, 0.3)} tex={`\\text{Left strip} = 4${a}`} size={52} color={AMB} />
      <Eq x={920} y={420} start={s(3, 0.35)} tex={'\\text{Overlap} = 4 \\times 4 = 16'} size={52} color={AMB} />
      <Eq x={920} y={520} start={s(4, 0.2)} tex={`\\text{L-shape} = 4${a} + 4${b} - 16`} size={52} />
      <Eq x={920} y={610} start={s(4, 0.6)} tex={`= ${a}${b} - 16`} size={52} />
      <Eq x={920} y={720} start={s(5, 0.5)} tex={`${a}${b} - (${a}${b} - 16) = 16`} size={52} color={VIO} />
    </Bg>
  );
};

// ---------- sol2-pairs ----------
const tl = (w: number, h: number) => Math.min(780 / w, 330 / h); // tile size so each block fills the space left of the list
const Sol2Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  const tilings: [number, number][] = [[16, 1], [8, 2], [4, 4]];
  const T = [0.2, 0.38, 0.56];
  const times = T.map((t) => s(0, t));
  const flip = s(0, 0.82);
  const res = [0.3, 0.52, 0.74].map((t) => s(1, t));
  const gone = s(2, 0.0);
  const fade = 1 - ease(f, gone, 10);
  return (
    <Bg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', ...fadeUp(f, -6) }}>
        <span style={{ display: 'inline-block', border: `7px solid ${OK}`, borderRadius: 24, padding: '8px 36px', background: C.card }}>
          <Tex tex={`(${a} - 4)(${b} - 4) = 16`} size={84} />
        </span>
      </div>
      <Tag x={960} y={310} center start={s(0, 0.05)} color={OK} size={48}>both positive: <i>a</i>, <i>b</i> ≥ 5</Tag>
      {/* tilings of the 16 squares */}
      {tilings.map(([w, h], i) => (
        <Box key={i} x={160} y={700 - h * tl(w, h)} w={w * tl(w, h)} h={h * tl(w, h)} start={times[i]} end={i < 2 ? times[i + 1] : s(1, 0.0)} fill={AREA_FILL} stroke={BLU} sw={4} grid={tl(w, h)} r={2} />
      ))}
      {/* list: the pairs, then the flips greyed, then +4 arrows */}
      {PAIRS.map(([p, q], i) => (
        <div key={i} style={{ position: 'absolute', left: 1000, top: 400 + i * 84, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', fontSize: 54, fontWeight: 800, opacity: fade }}>
          <span style={{ color: C.muted, opacity: ease(f, times[i] + 4, 10) }}>{p} × {q}</span>
          <span style={{ opacity: ease(f, res[i] - 4, 8), color: AMB, fontSize: 48 }}>+4 →</span>
          <span style={{ opacity: ease(f, res[i], 8), color: OK, fontSize: 58, fontWeight: 900 }}>{RECTS[i][0]} × {RECTS[i][1]}</span>
        </div>
      ))}
      {FLIPS.map(([p, q], i) => (
        <div key={i} style={{ position: 'absolute', left: 1000, top: 400 + (3 + i) * 84, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', fontSize: 54, fontWeight: 800, color: C.muted, opacity: ease(f, flip + 5 * i, 10) * 0.5 * fade }}>
          <span>{p} × {q}</span>
          <span style={{ fontSize: 40 }}>flip</span>
        </div>
      ))}
      {/* tip */}
      <Card x={160} y={450} w={1600} start={s(2, 0.1)} style={{ textAlign: 'center', padding: '28px 30px' }}>
        <Tex tex={`${a}${b} = (\\text{number}) \\cdot ${a} + (\\text{number}) \\cdot ${b}`} size={58} />
      </Card>
      <Tag x={960} y={640} center start={s(2, 0.6)} color={OK} size={60}>fill in the corner</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const ListCol: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {RECTS.map(([p, q], i) => (
        <div key={i} style={{ position: 'absolute', left: 1440, top: 200 + i * 100, fontSize: 54, fontWeight: 800, color: OK, whiteSpace: 'nowrap', opacity: ease(f, start + 3 * i, 8) }}>
          {p} × {q}
        </div>
      ))}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  const win = (l: number, l2: number, children: React.ReactNode) => <Vis a={s(l, 0.0) - 4} b={s(l2, 0.0) - 2}>{children}</Vis>;
  return (
    <Bg>
      <ListCol start={-8} />
      {win(0, 1, (
        <>
          <ChoiceChip x={140} y={200} letter="A" value={2} start={s(0, 0.0)} size={96} />
          <Tag x={1450} y={500} start={s(0, 0.5)} color={ERR} size={44}>left out</Tag>
          <Say x={140} y={420} start={s(0, 0.8)} size={64} color={OK}>squares count ✓</Say>
          <Strike x={1430} y={430} w={230} start={s(0, 0.4)} />
        </>
      ))}
      {win(1, 3, (
        <>
          <ChoiceChip x={140} y={200} letter="D" value={5} start={s(1, 0.0)} size={96} />
          {/* 5 × 20 and 6 × 12, standing and lying (10 px per unit) */}
          <Box x={140} y={390} w={50} h={200} start={s(1, 0.25)} fill={AREA_FILL} stroke={VIO} sw={5} />
          <Box x={230} y={540} w={200} h={50} start={s(1, 0.5)} fill={AREA_FILL} stroke={ERR} sw={5} />
          <Lbl x={290} y={640} start={s(1, 0.3)} size={52} color={VIO}>5 × 20</Lbl>
          <Box x={580} y={470} w={60} h={120} start={s(1, 0.65)} fill={AREA_FILL} stroke={VIO} sw={5} />
          <Box x={680} y={530} w={120} h={60} start={s(1, 0.85)} fill={AREA_FILL} stroke={ERR} sw={5} />
          <Lbl x={690} y={640} start={s(1, 0.7)} size={52} color={VIO}>6 × 12</Lbl>
          <Strike x={220} y={561} w={220} start={s(2, 0.35)} />
          <Strike x={670} y={556} w={140} start={s(2, 0.35)} />
          <Tag x={900} y={700} start={s(2, 0.35)} color={ERR} size={52}>= same rectangle</Tag>
        </>
      ))}
      {win(3, 4, (
        <>
          <ChoiceChip x={140} y={200} letter="E" value={6} start={s(3, 0.0)} size={96} />
          <Box x={140} y={420} w={100} h={100} start={s(3, 0.2)} fill={AREA_FILL} stroke={OK} sw={6} />
          <Turner cx={190} cy={470} w={100} h={100} from={s(3, 0.45)} to={s(3, 0.45) + 30} start={s(3, 0.4)} color={ERR} />
          <Tag x={290} y={445} start={s(3, 0.6)} color={ERR} size={48}>same square</Tag>
          <Eq x={140} y={600} start={s(3, 0.75)} tex={'3 \\times 2 = 6'} size={84} />
        </>
      ))}
      {win(4, 5, (
        <>
          <ChoiceChip x={140} y={200} letter="C" value={4} start={s(4, 0.0)} size={96} />
          <Say x={140} y={400} start={s(4, 0.2)} size={60} color={ERR}>both turns, no square</Say>
          <Eq x={140} y={520} start={s(4, 0.75)} tex={'2 \\times 2 = 4'} size={84} />
          <Strike x={1430} y={430} w={230} start={s(4, 0.45)} />
        </>
      ))}
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={160} y={160} w={1600} start={4} style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.3, padding: '28px 40px' }}>
      Whole-number sides again. <span style={{ color: ERR, fontWeight: 900 }}>Area = perimeter</span> (the same number). How many rectangles are possible?
    </Card>
    <GenRect x={660} y={490} w={408} h={240} start={at(scene, 0, 0.5)} />
  </Bg>
);

// ---------- variant-answer ----------
const VX = 140;
const VY = 260;
const VU = 50;
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  const vp: [number, number][] = [[1, 4], [2, 2]];
  const vr: [number, number][] = [[3, 6], [4, 4]];
  const L3 = [0.3, 0.65].map((t) => s(3, t));
  const ans = s(4, 0.88);
  return (
    <Bg>
      <Box x={VX} y={VY} w={12 * VU} h={6 * VU} start={-6} fill={AREA_FILL} stroke={BLU} sw={7} />
      <Lbl x={VX + 6 * VU} y={VY + 6 * VU + 44} start={-6} color={GRN} size={56}><i>b</i></Lbl>
      <Lbl x={VX - 40} y={VY + 3 * VU} start={-6} color={VIO} size={56}><i>a</i></Lbl>
      <Box x={VX} y={VY + 4 * VU} w={12 * VU} h={2 * VU} start={s(0, 0.55)} fill={STRIP} stroke={AMB} sw={5} />
      <Box x={VX} y={VY} w={2 * VU} h={6 * VU} start={s(0, 0.7)} fill={STRIP} stroke={AMB} sw={5} />
      <Lbl x={VX + 12 * VU + 30} y={VY + 5 * VU} start={s(0, 0.8)} color={AMB} size={56}>2</Lbl>
      <Lbl x={VX + VU} y={VY - 28} start={s(0, 0.85)} color={AMB} size={56}>2</Lbl>
      <Box x={VX} y={VY + 4 * VU} w={2 * VU} h={2 * VU} start={s(1, 0.1)} fill={STRIP2} stroke={AMB} sw={6} />
      <Lbl x={VX + VU} y={VY + 6 * VU + 44} start={s(1, 0.2)} size={52} color={AMB}>2 × 2</Lbl>
      <Box x={VX + 2 * VU} y={VY} w={10 * VU} h={4 * VU} start={s(1, 0.5)} stroke={VIO} sw={6} dashed fill="rgba(255,255,255,0.85)" />
      {/* rows */}
      <Eq x={960} y={170} start={s(0, 0.3)} tex={`${a}${b} = 2${a} + 2${b}`} size={56} color={AMB} />
      <Box x={940} y={290} w={760} h={110} start={s(1, 0.55)} stroke={OK} sw={6} r={20} />
      <Eq x={970} y={308} start={s(1, 0.6)} tex={`(${a} - 2)(${b} - 2) = 4`} size={60} />
      <Tag x={960} y={410} start={s(2, 0.05)} color={OK} size={44}>both positive ✓</Tag>
      {vp.map(([p, q], i) => {
        const t0 = [0.45, 0.75][i];
        return (
          <div key={i} style={{ position: 'absolute', left: 960, top: 490 + i * 90, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', fontSize: 54, fontWeight: 800 }}>
            <span style={{ color: C.muted, opacity: ease(f, s(2, t0), 10) }}>{p} × {q}</span>
            <span style={{ color: AMB, fontSize: 46, opacity: ease(f, L3[i] - 4, 8) }}>+2 →</span>
            <span style={{ color: OK, fontSize: 58, fontWeight: 900, opacity: ease(f, L3[i], 8) }}>{vr[i][0]} × {vr[i][1]}</span>
          </div>
        );
      })}
      {/* line 5: the 3 by 6 check, 18 inside, 18 around */}
      <Box x={960} y={700} w={240} h={120} start={s(5, 0.1)} fill={AREA_FILL} stroke={AMB} sw={6} grid={40} />
      <Eq x={1260} y={680} start={s(5, 0.35)} tex={'\\text{Area} = 18'} size={52} color={BLU} />
      <Eq x={1260} y={760} start={s(5, 0.6)} tex={'\\text{Perimeter} = 18'} size={52} color={AMB} />
      <Confetti x={440} y={740} start={ans} seed={47} />
      <Badge x={440} y={760} start={s(4, 0.6)} text="2 rectangles" w={620} h={150} size={72} />
      <Chime at={ans} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  const sw = s(0, 0.7);
  return (
    <Bg>
      <Card x={160} y={140} w={1600} start={s(0, 0.05)} color={VIO} style={{ textAlign: 'center', padding: '24px 30px' }}>
        <Tex tex={`${a}${b} = 4${a} + 4${b}`} size={66} />
      </Card>
      <Box x={200} y={310} w={70} h={70} start={s(0, 0.4)} fill={STRIP2} stroke={AMB} sw={6} />
      <Say x={300} y={316} start={s(0, 0.45)} size={52} color={AMB}>+ corner, both sides</Say>
      <div style={{ opacity: 1 - ease(f, sw, 10) }}>
        <Eq x={420} y={450} start={s(0, 0.5)} tex={`${a}${b} - 4${a} - 4${b} + 16 = 16`} size={68} />
      </div>
      <Eq x={440} y={450} start={sw} tex={`(${a} - 4)(${b} - 4) = 16`} size={76} color={OK} />
      {PAIRS.map(([p, q], i) => (
        <div key={i} style={{ position: 'absolute', left: 300 + i * 380, top: 640, fontSize: 60, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, s(1, 0.15 + 0.12 * i), 8) }}>
          {p} × {q}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 300 + 2 * 380 - 24, top: 622, width: 220, height: 96, borderRadius: 48, border: `6px solid ${OK}`, opacity: ease(f, s(1, 0.7), 10) }} />
      <Tag x={300 + 2 * 380 + 220} y={638} start={s(1, 0.75)} color={OK} size={44}>count once</Tag>
      <SignOff start={s(2, 0.3)} text="Bye for now!" />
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
  sol2: Sol2,
  'sol2-pairs': Sol2Pairs,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the generic 17 : 10 rectangle, blue inside, thick amber edge, "?" on both sides ----------
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[<span key="a" style={{ fontSize: 88 }}>Double</span>, <span key="b" style={{ color: ERR, fontSize: 88 }}>the Edge?</span>]}
  >
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <rect x={120} y={170} width={440} height={259} rx={10} fill="rgba(60,131,246,0.30)" stroke={AMB} strokeWidth={22} />
      <text x={50} y={335} textAnchor="middle" fontSize={130} fontWeight={900} fill={C.muted}>?</text>
      <text x={630} y={335} textAnchor="middle" fontSize={130} fontWeight={900} fill={C.muted}>?</text>
    </svg>
  </ThumbFrame>
);
