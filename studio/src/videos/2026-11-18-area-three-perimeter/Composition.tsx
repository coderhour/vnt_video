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
const CH = [4, 5, 6, 8, 9];
const Q = (
  <>
    A rectangle has whole-number side lengths, and its area is 3 times its perimeter. How many different rectangles are possible? (Turning one sideways doesn’t make a new one.)
  </>
);
const VQ = <>Whole-number sides again. Area = 4 × perimeter. How many rectangles are possible?</>;
const PAIRS: [number, number][] = [[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]];
const RECTS: [number, number][] = [[7, 42], [8, 24], [9, 18], [10, 15], [12, 12]];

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

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  const t = (x: number) => Math.round(L * x);
  const f = useCurrentFrame();
  const wob = Math.sin(f / 9) * 5 * ease(f, t(0.8), 10);
  return (
    <Bg>
      <Box x={680} y={240} w={560} h={280} start={-12} fill={AREA_FILL} stroke={AMB} sw={8} />
      <Lbl x={960} y={205} start={-12} size={60}>20</Lbl>
      <Lbl x={632} y={380} start={-12} size={60}>10</Lbl>
      <Tag x={430} y={600} start={t(0.5)} color={BLU} size={60}>Area</Tag>
      <Tag x={1000} y={600} start={t(0.78)} color={AMB} size={60}>3 × Perimeter</Tag>
      <Lbl x={895} y={632} start={t(0.62)} size={110} color={C.muted}><span style={{ display: 'inline-block', transform: `rotate(${wob}deg)` }}>?</span></Lbl>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const turn = at(scene, 2, 0.55);
  return (
    <Bg>
      <Card x={120} y={160} w={1680} start={0} style={{ fontSize: 54, fontWeight: 600, lineHeight: 1.32, padding: '24px 36px' }}>
        A rectangle has <Mark on={at(scene, 1, 0.25)}>whole-number side lengths</Mark>, and its <Mark on={at(scene, 1, 0.6)}>area is 3 times its perimeter</Mark>. <Mark on={at(scene, 2, 0.05)}>How many different rectangles</Mark> are possible? (Turning one sideways doesn’t make a new one.)
      </Card>
      <ChoiceRow x={470} y={470} items={CH} size={60} start={() => 4} pulse={(i) => at(scene, 3, 0.2 + 0.15 * i)} />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, turn - 6, 10) }}>
        <Turner cx={760} cy={750} w={170} h={64} from={turn} to={turn + 28} start={turn - 6} color={VIO} />
      </div>
      <Tag x={900} y={715} start={turn + 30} color={OK} size={52}>= same rectangle</Tag>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  const R = 24; // px per unit for the 10 x 20 rectangle
  return (
    <Bg>
      <Card x={120} y={150} w={1680} start={-10} style={{ fontSize: 36, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>{Q}</Card>
      <ChoiceRow x={560} y={320} items={CH} size={40} start={() => -10} />
      {/* R20 */}
      <Box x={200} y={490} w={20 * R} h={10 * R} start={-10} end={s(2, 0.02)} fill={AREA_FILL} stroke={AMB} sw={8} />
      <Lbl x={200 + 10 * R} y={460} start={-10} end={s(2, 0.02)} size={56}>20</Lbl>
      <Lbl x={160} y={490 + 5 * R} start={-10} end={s(2, 0.02)} size={56}>10</Lbl>
      <Eq x={780} y={425} start={s(0, 0.2)} end={s(2, 0.02)} tex={'\\text{Area} = 10 \\times 20 = 200'} size={56} color={BLU} />
      <Eq x={780} y={510} start={s(0, 0.45)} end={s(2, 0.02)} tex={'\\text{Perimeter} = 10 + 20 + 10 + 20 = 60'} size={56} color={AMB} />
      <Eq x={780} y={595} start={s(0, 0.78)} end={s(2, 0.02)} tex={'3 \\times 60 = 180'} size={56} color={AMB} />
      <Tag x={200} y={760} start={s(1, 0.15)} end={s(2, 0.02)} color={BLU} size={52}>Area wins</Tag>
      <Eq x={780} y={690} start={s(1, 0.55)} end={s(2, 0.02)} tex={'\\text{Area} = 3 \\times \\text{Perimeter}'} size={56} />
      {/* generic rectangle */}
      <GenRect x={200} y={490} w={20 * R} h={10 * R} start={s(2, 0.05)} />
      <Eq x={780} y={430} start={s(2, 0.4)} tex={`\\text{Perimeter} = 2${a} + 2${b}`} size={60} color={AMB} />
      <Eq x={780} y={530} start={s(3, 0.1)} tex={`3 \\times (2${a} + 2${b}) = 6${a} + 6${b}`} size={60} color={AMB} />
      <Box x={760} y={640} w={940} h={110} start={s(3, 0.55)} stroke={OK} sw={6} r={20} />
      <Eq x={790} y={657} start={s(3, 0.6)} tex={`${a} \\times ${b} = 6${a} + 6${b}`} size={64} />
    </Bg>
  );
};

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{Q}</Card>
    <ChoiceRow x={110} y={560} items={CH} size={44} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={160} w={1020} start={0} style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{VQ}</Card>
    <GenRect x={300} y={540} w={400} h={200} start={4} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-bounds ----------
const DX = 58;
const X = (n: number) => 130 + (n - 1) * DX;
const Sol1Bounds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  const band = (from: number, to: number, color: string, start: number, op = 0.18) => (
    <div style={{ position: 'absolute', left: X(from) - DX / 2, top: 470, width: (to - from) * DX + DX, height: 120, borderRadius: 14, background: color, opacity: ease(f, start, 12) * op * 5 }} />
  );
  const tickColor = (n: number) => {
    if (n <= 6) return ease(f, s(2, 0.4), 10) > 0.5 ? ERR : C.ink;
    if (n >= 13) return ease(f, s(4, 0.45), 10) > 0.5 ? ERR : C.ink;
    return ease(f, s(4, 0.55), 10) > 0.5 ? VIO : C.ink;
  };
  const jump = ease(f, s(2, 0.55), 14);
  const mx = 130 + (X(3) - 130) * (1 - jump) + (X(7) - X(3)) * jump + 0;
  return (
    <Bg>
      <Eq x={1020} y={150} start={-6} tex={`${a}${b} = 6${a} + 6${b}`} size={60} />
      <div style={{ position: 'absolute', left: 110, top: 528, width: 860, height: 6, borderRadius: 3, background: C.muted }} />
      {band(1, 6, '#8a91a0', s(1, 0.5), 0.12)}
      {band(1, 6, ERR, s(2, 0.4), 0.14)}
      {band(13, 15, ERR, s(4, 0.45), 0.14)}
      {band(7, 12, VIO, s(4, 0.55), 0.14)}
      {range(15).map((k) => (
        <div key={k} style={{ position: 'absolute', left: X(k + 1) - DX / 2, top: 548, width: DX, textAlign: 'center', fontSize: 38, fontWeight: 800, color: tickColor(k + 1) }}>
          {k + 1}
        </div>
      ))}
      <Strike x={X(1) - 20} y={522} w={X(6) - X(1) + 40} start={s(2, 0.45)} />
      <Strike x={X(13) - 20} y={522} w={X(15) - X(13) + 40} start={s(4, 0.5)} />
      <div style={{ position: 'absolute', left: mx - 70, top: 380, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 24px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, s(0, 0.3), 10) }}>
        <i>a</i> {jump > 0.5 ? '≥ 7' : '= ?'}
      </div>
      <Eq x={400} y={640} start={s(4, 0.7)} tex={`7 \\le ${a} \\le 12`} size={60} />
      <Eq x={1020} y={250} start={s(1, 0.5)} tex={`${a} \\le 6 \\Rightarrow ${a}${b} \\le 6${b}`} size={56} />
      <Eq x={1020} y={350} start={s(2, 0.3)} tex={`6${a} + 6${b} > 6${b}`} size={56} />
      <Tag x={1600} y={350} start={s(2, 0.45)} color={ERR} size={44}>too small</Tag>
      <Eq x={1020} y={450} start={s(3, 0.25)} tex={`6${a} \\le 6${b}`} size={56} />
      <Eq x={1020} y={550} start={s(3, 0.55)} tex={`6${a} + 6${b} \\le 6${b} + 6${b} = 12${b}`} size={56} />
      <Eq x={1020} y={690} start={s(4, 0.3)} tex={`${a}${b} \\le 12${b} \\Rightarrow ${a} \\le 12`} size={56} />
    </Bg>
  );
};

// ---------- sol1-table ----------
const TY = (i: number) => 170 + i * 92;
const Sol1Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  const rows: { a: number; tex: string; b?: number; at: number; bad?: boolean }[] = [
    { a: 7, tex: '42 / 1', b: 42, at: s(2, 0.0) },
    { a: 8, tex: '48 / 2', b: 24, at: s(2, 0.5) },
    { a: 9, tex: '54 / 3', b: 18, at: s(3, 0.0) },
    { a: 10, tex: '60 / 4', b: 15, at: s(3, 0.5) },
    { a: 11, tex: '66 / 5', at: s(4, 0.0), bad: true },
    { a: 12, tex: '72 / 6', b: 12, at: s(4, 0.55) },
  ];
  const dim = 1 - ease(f, s(5, 0.0), 8) * (1 - ease(f, s(6, 0.0), 12));
  const pulse = ease(f, s(6, 0.55), 8) * (1 - ease(f, s(6, 0.55) + 10, 16));
  const ans = s(6, 0.84);
  return (
    <Bg>
      {/* left: algebra */}
      <Vis b={s(5, 0.0)}>
        <Eq x={120} y={170} start={s(0, 0.45)} tex={`${a}${b} - 6${b} = 6${a}`} size={60} />
        <Eq x={120} y={270} start={s(0, 0.8)} tex={`${b}(${a} - 6) = 6${a}`} size={60} />
        <Box x={100} y={380} w={800} h={210} start={s(1, 0.1)} stroke={OK} sw={6} r={20} />
        <Eq x={130} y={405} start={s(1, 0.12)} tex={`${b} = \\dfrac{6${a}}{${a} - 6}`} size={64} />
      </Vis>
      {/* check card */}
      <Vis a={s(5, 0.0)} b={s(6, 0.0)}>
        <Box x={120} y={170} w={700} h={110} start={s(5, 0.0)} fill={AREA_FILL} stroke={AMB} sw={8} />
        <Lbl x={470} y={225} start={s(5, 0.05)} size={52}><span style={{ color: VIO }}>7</span> × <span style={{ color: GRN }}>42</span> (not to scale)</Lbl>
        <Eq x={120} y={330} start={s(5, 0.2)} tex={'\\text{Area} = 7 \\times 42 = 294'} size={50} color={BLU} />
        <Eq x={120} y={420} start={s(5, 0.4)} tex={'\\text{Perimeter} = 7 + 42 + 7 + 42 = 98'} size={50} color={AMB} />
        <Eq x={120} y={510} start={s(5, 0.7)} tex={'3 \\times 98 = 294'} size={50} color={AMB} />
        <MarkIcon ok x={560} y={514} size={56} start={s(5, 0.8)} />
      </Vis>
      {/* table */}
      <div style={{ opacity: dim }}>
        <Vis a={s(1, 0.4)}>
          <div style={{ position: 'absolute', left: 930, top: 110, fontSize: 44, fontWeight: 800 }}>
            <span style={{ color: VIO }}><i>a</i></span>
          </div>
          <div style={{ position: 'absolute', left: 1060, top: 112, fontSize: 40, fontWeight: 800, color: C.muted }}>6<i>a</i> ÷ (<i>a</i> − 6)</div>
          <div style={{ position: 'absolute', left: 1590, top: 110, fontSize: 44, fontWeight: 800, color: GRN }}><i>b</i></div>
          <div style={{ position: 'absolute', left: 900, top: 164, width: 940, height: 4, background: C.line }} />
          {range(6).map((i) => (
            <div key={i} style={{ position: 'absolute', left: 930, top: TY(i) + 22, fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(f, s(1, 0.55 + 0.05 * i), 8) }}>{7 + i}</div>
          ))}
        </Vis>
        {rows.map((r, i) => {
          const on = ease(f, r.at, 10);
          const isLast = i === 5;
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
                  <Tag x={960} y={TY(5) + 100} start={s(6, 0.1)} color={OK} size={44}>square = rectangle</Tag>
                </>
              )}
            </div>
          );
        })}
      </div>
      <Confetti x={480} y={430} start={ans} seed={31} />
      <Badge x={480} y={430} start={ans} text="5 rectangles · B" w={780} h={170} size={64} />
      <Chime at={ans} />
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
      <Tag x={140} y={700} start={s(0, 0.75)} color={VIO} size={44}><i>a</i>, <i>b</i> ≥ 7</Tag>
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
      <Tag x={430} y={700} start={s(3, 0.6)} color={AMB} size={44}>counted twice</Tag>
      {/* unshaded corner */}
      <Box x={FX + 6 * U} y={FY} w={9 * U} h={4 * U} start={s(5, 0.2)} stroke={VIO} sw={6} dashed fill="rgba(255,255,255,0.85)" />
      <Lbl x={FX + 10.5 * U} y={FY - 26} start={s(5, 0.35)} color={GRN} size={52}><i>b</i> − 6</Lbl>
      <Lbl x={FX + 15 * U + 85} y={FY + 2 * U} start={s(5, 0.45)} color={VIO} size={52}><i>a</i> − 6</Lbl>
      <Lbl x={FX + 10.5 * U} y={FY + 2 * U} start={s(5, 0.65)} color={C.ink} size={84}>36</Lbl>
      {/* rows */}
      <Eq x={920} y={240} start={s(1, 0.3)} tex={`\\text{Bottom strip} = 6${b}`} size={52} color={AMB} />
      <Eq x={920} y={330} start={s(2, 0.3)} tex={`\\text{Left strip} = 6${a}`} size={52} color={AMB} />
      <Eq x={920} y={420} start={s(3, 0.35)} tex={'\\text{Overlap} = 6 \\times 6 = 36'} size={52} color={AMB} />
      <Eq x={920} y={520} start={s(4, 0.2)} tex={`\\text{L-shape} = 6${a} + 6${b} - 36`} size={52} />
      <Eq x={920} y={610} start={s(4, 0.6)} tex={`= ${a}${b} - 36`} size={52} />
      <Eq x={920} y={720} start={s(5, 0.5)} tex={`${a}${b} - (${a}${b} - 36) = 36`} size={52} color={VIO} />
    </Bg>
  );
};

// ---------- sol2-pairs ----------
const tl = (w: number, h: number) => Math.min(780 / w, 360 / h); // tile size so each block fills the space left of the list
const Sol2Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  const T = [0.05, 0.25, 0.45, 0.62, 0.8];
  const tilings: [number, number][] = [[6, 6], [36, 1], [18, 2], [12, 3], [9, 4], [6, 6]];
  const times = [s(1, 0.55), s(2, T[0]), s(2, T[1]), s(2, T[2]), s(2, T[3]), s(2, T[4])];
  const res = [0.17, 0.3, 0.43, 0.56, 0.7].map((t) => s(3, t));
  return (
    <Bg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', ...fadeUp(f, s(0, 0.2)) }}>
        <span style={{ display: 'inline-block', border: `7px solid ${OK}`, borderRadius: 24, padding: '8px 36px', background: C.card }}>
          <Tex tex={`(${a} - 6)(${b} - 6) = 36`} size={84} />
        </span>
      </div>
      <Tag x={960} y={325} center start={s(1, 0.1)} color={OK} size={48}>both positive: <i>a</i>, <i>b</i> ≥ 7</Tag>
      {/* tilings of the 36 squares */}
      {tilings.map(([w, h], i) => (
        <Box key={i} x={160} y={640 - h * tl(w, h)} w={w * tl(w, h)} h={h * tl(w, h)} start={times[i]} end={i < 5 ? times[i + 1] : s(3, 0.0)} fill={AREA_FILL} stroke={BLU} sw={4} grid={tl(w, h)} r={2} />
      ))}
      {/* ghost list */}
      {PAIRS.map(([p, q], i) => (
        <div key={i} style={{ position: 'absolute', left: 1000, top: 410 + i * 84, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', fontSize: 54, fontWeight: 800 }}>
          <span style={{ color: C.muted, opacity: ease(f, s(2, T[i] + 0.04), 10) * (1 - ease(f, s(4, 0.0), 10)) * 1 + 0 }}>
            {p} × {q}
          </span>
          <span style={{ opacity: ease(f, res[i] - 4, 8) * (1 - ease(f, s(4, 0.0), 10)), color: AMB, fontSize: 48 }}>+6 →</span>
          <span style={{ opacity: ease(f, res[i], 8) * (1 - ease(f, s(4, 0.0), 10)), color: OK, fontSize: 58, fontWeight: 900 }}>
            {RECTS[i][0]} × {RECTS[i][1]}
          </span>
        </div>
      ))}
      <Tag x={160} y={700} start={s(3, 0.9)} end={s(4, 0)} color={OK} size={64}>5 pairs = 5 rectangles</Tag>
      {/* tip */}
      <Card x={160} y={450} w={1600} start={s(4, 0.1)} style={{ textAlign: 'center', padding: '28px 30px' }}>
        <Tex tex={`${a}${b} = (\\text{number}) \\cdot ${a} + (\\text{number}) \\cdot ${b}`} size={58} />
      </Card>
      <Tag x={960} y={640} center start={s(4, 0.6)} color={OK} size={60}>fill in the corner</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const ListCol: React.FC<{ start: number; extra?: React.ReactNode }> = ({ start, extra }) => {
  const f = useCurrentFrame();
  return (
    <>
      {RECTS.map(([p, q], i) => (
        <div key={i} style={{ position: 'absolute', left: 1440, top: 200 + i * 100, fontSize: 54, fontWeight: 800, color: OK, whiteSpace: 'nowrap', opacity: ease(f, start + 3 * i, 8) }}>
          {p} × {q}
        </div>
      ))}
      {extra}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  const Sw = (l: number) => [s(l, 0.0), s(l + 1, 0.0)] as const; // the line's window
  const win = (l: number, children: React.ReactNode) => <Vis a={Sw(l)[0] - 4} b={Sw(l)[1] - 2}>{children}</Vis>;
  const D = [1, 2, 3, 4, 6, 9, 12, 18, 36];
  return (
    <Bg>
      <ListCol start={-8} />
      {win(0, (
        <>
          <ChoiceChip x={140} y={200} letter="A" value={4} start={s(0, 0.0)} size={96} />
          <Tag x={1450} y={700} start={s(0, 0.5)} color={ERR} size={44}>left out</Tag>
          <Say x={140} y={420} start={s(0, 0.8)} size={64} color={OK}>squares count ✓</Say>
          <Strike x={1430} y={630} w={230} start={s(0, 0.4)} />
        </>
      ))}
      {win(1, (
        <>
          <ChoiceChip x={140} y={200} letter="C" value={6} start={s(1, 0.0)} size={96} />
          <Say x={140} y={400} start={s(1, 0.25)} size={72} color={OK}>6 × 6</Say>
          <Say x={440} y={400} start={s(1, 0.5)} size={72} color={ERR}>6 × 6</Say>
          <Eq x={140} y={560} start={s(1, 0.75)} tex={'5 + 1 = 6'} size={84} />
        </>
      ))}
      {win(2, (
        <>
          <ChoiceChip x={140} y={200} letter="E" value={9} start={s(2, 0.0)} size={96} />
          {D.map((d, i) => (
            <div key={d} style={{ position: 'absolute', left: 140 + i * 128, top: 460, width: 112, height: 112, borderRadius: 24, background: C.card, border: `5px solid ${ERR}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, s(2, 0.45 + 0.05 * i), 8) }}>
              {d}
            </div>
          ))}
        </>
      ))}
      {win(3, (
        <>
          <Box x={140} y={400} w={420} h={70} start={s(3, 0.15)} fill={AREA_FILL} stroke={VIO} sw={6} />
          <Lbl x={350} y={520} start={s(3, 0.2)} size={56} color={VIO}>7 × 42</Lbl>
          <Turner cx={900} cy={560} w={420} h={70} from={s(3, 0.4)} to={s(3, 0.4) + 34} start={s(3, 0.35)} color={VIO} />
          <Lbl x={1130} y={560} start={s(3, 0.4) + 36} size={56} color={VIO}>42 × 7</Lbl>
          <Tag x={560} y={700} start={s(3, 0.7)} color={ERR} size={52}>= same rectangle</Tag>
        </>
      ))}
      {win(4, (
        <>
          <ChoiceChip x={140} y={200} letter="D" value={8} start={s(4, 0.0)} size={96} />
          {range(4).map((i) => (
            <div key={i} style={{ opacity: ease(f, s(4, 0.2 + 0.07 * i), 8) }}>
              <Box x={140} y={350 + i * 100 + 30} w={150} h={34} start={s(4, 0.2 + 0.07 * i)} fill={AREA_FILL} stroke={VIO} sw={5} />
              <Box x={330} y={350 + i * 100} w={34} h={90} start={s(4, 0.24 + 0.07 * i)} fill={AREA_FILL} stroke={VIO} sw={5} />
            </div>
          ))}
          <Box x={490} y={420} w={90} h={90} start={s(4, 0.5)} fill={AREA_FILL} stroke={OK} sw={6} />
          <Strike x={470} y={460} w={130} start={s(4, 0.55)} />
          <Strike x={1430} y={630} w={230} start={s(4, 0.55)} />
          <Eq x={700} y={420} start={s(4, 0.72)} tex={'4 \\times 2 = 8'} size={84} />
        </>
      ))}
      {win(5, (
        <>
          <Say x={140} y={190} start={s(5, 0.0)} size={52} color={C.muted}>pairs that multiply to 36</Say>
          {PAIRS.map(([p, q], i) => (
            <div key={i} style={{ position: 'absolute', left: 140, top: 270 + i * 88, fontSize: 60, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, s(5, 0.05 + 0.04 * i), 8) }}>
              {p} × {q}
            </div>
          ))}
          <div style={{ position: 'absolute', left: 110, top: 270 + 4 * 88 - 6, width: 270, height: 86, borderRadius: 43, border: `6px solid ${OK}`, opacity: ease(f, s(5, 0.55), 10) }} />
          <Tag x={430} y={270 + 4 * 88 + 6} start={s(5, 0.65)} color={OK} size={48}>pairs with itself: count once</Tag>
        </>
      ))}
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={160} y={160} w={1600} start={4} style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.3, padding: '28px 40px' }}>
      Whole-number sides again. Area = <span style={{ color: ERR, fontWeight: 900 }}>4</span> × perimeter. How many rectangles are possible?
    </Card>
    <GenRect x={660} y={440} w={600} h={220} start={at(scene, 0, 0.5)} />
  </Bg>
);

// ---------- variant-answer ----------
const VX = 140;
const VY = 260;
const VU = 25;
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  const vp: [number, number][] = [[1, 64], [2, 32], [4, 16], [8, 8]];
  const vr: [number, number][] = [[9, 72], [10, 40], [12, 24], [16, 16]];
  const L4 = [0.15, 0.35, 0.55, 0.75].map((t) => s(3, t));
  const ans = s(4, 0.88);
  return (
    <Bg>
      <Box x={VX} y={VY} w={24 * VU} h={12 * VU} start={-6} fill={AREA_FILL} stroke={BLU} sw={7} />
      <Lbl x={VX + 12 * VU} y={VY + 12 * VU + 44} start={-6} color={GRN} size={56}><i>b</i></Lbl>
      <Lbl x={VX - 40} y={VY + 6 * VU} start={-6} color={VIO} size={56}><i>a</i></Lbl>
      <Box x={VX} y={VY + 4 * VU} w={24 * VU} h={8 * VU} start={s(0, 0.55)} fill={STRIP} stroke={AMB} sw={5} />
      <Box x={VX} y={VY} w={8 * VU} h={12 * VU} start={s(0, 0.7)} fill={STRIP} stroke={AMB} sw={5} />
      <Lbl x={VX + 24 * VU + 30} y={VY + 8 * VU} start={s(0, 0.8)} color={AMB} size={56}>8</Lbl>
      <Lbl x={VX + 4 * VU} y={VY - 28} start={s(0, 0.85)} color={AMB} size={56}>8</Lbl>
      <Box x={VX} y={VY + 4 * VU} w={8 * VU} h={8 * VU} start={s(1, 0.1)} fill={STRIP2} stroke={AMB} sw={6} />
      <Lbl x={VX + 4 * VU} y={VY + 8 * VU} start={s(1, 0.2)} size={48}><span style={{ color: '#fff', textShadow: '0 0 6px rgba(0,0,0,0.5)' }}>8 × 8</span></Lbl>
      <Box x={VX + 8 * VU} y={VY} w={16 * VU} h={4 * VU} start={s(1, 0.5)} stroke={VIO} sw={6} dashed fill="rgba(255,255,255,0.85)" />
      {/* rows */}
      <Eq x={960} y={170} start={s(0, 0.3)} tex={`4 \\times (2${a} + 2${b}) = 8${a} + 8${b}`} size={56} color={AMB} />
      <Box x={940} y={290} w={760} h={110} start={s(1, 0.55)} stroke={OK} sw={6} r={20} />
      <Eq x={970} y={308} start={s(1, 0.6)} tex={`(${a} - 8)(${b} - 8) = 64`} size={60} />
      <Tag x={960} y={410} start={s(2, 0.05)} color={OK} size={44}>both positive ✓</Tag>
      {vp.map(([p, q], i) => {
        const t0 = [0.4, 0.55, 0.7, 0.85][i];
        return (
          <div key={i} style={{ position: 'absolute', left: 960, top: 480 + i * 80, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', fontSize: 54, fontWeight: 800 }}>
            <span style={{ color: C.muted, opacity: ease(f, s(2, t0), 10) }}>{p} × {q}</span>
            <span style={{ color: AMB, fontSize: 46, opacity: ease(f, L4[i] - 4, 8) }}>+8 →</span>
            <span style={{ color: OK, fontSize: 58, fontWeight: 900, opacity: ease(f, L4[i], 8) }}>{vr[i][0]} × {vr[i][1]}</span>
          </div>
        );
      })}
      <Box x={1700} y={480 + 3 * 80 + 6} w={60} h={60} start={L4[3] + 6} fill={AREA_FILL} stroke={OK} sw={6} />
      <Confetti x={440} y={740} start={ans} seed={47} />
      <Badge x={440} y={740} start={s(4, 0.6)} text="4 rectangles" w={620} h={150} size={72} />
      <Chime at={ans} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  const sw = s(2, 0.45);
  return (
    <Bg>
      <Card x={160} y={140} w={1600} start={s(0, 0.2)} color={VIO} style={{ textAlign: 'center', padding: '24px 30px' }}>
        <Tex tex={`${a}${b} = (\\text{number}) \\cdot ${a} + (\\text{number}) \\cdot ${b}`} size={62} />
      </Card>
      <Box x={200} y={290} w={70} h={70} start={s(0, 0.6)} fill={STRIP2} stroke={AMB} sw={6} />
      <Say x={300} y={296} start={s(0, 0.7)} size={52} color={AMB}>+ corner, both sides</Say>
      <Eq x={200} y={400} start={s(1, 0.15)} tex={'(\\quad) \\times (\\quad)'} size={80} />
      <Say x={700} y={425} start={s(1, 0.5)} size={52} color={OK}>two numbers multiplied together</Say>
      <div style={{ opacity: 1 - ease(f, sw, 10) }}>
        <Eq x={420} y={530} start={s(2, 0.1)} tex={`${a}${b} - 6${a} - 6${b} + 36 = 36`} size={68} />
      </div>
      <Eq x={560} y={530} start={sw} tex={`(${a} - 6)(${b} - 6) = 36`} size={76} color={OK} />
      {PAIRS.map(([p, q], i) => (
        <div key={i} style={{ position: 'absolute', left: 160 + i * 280, top: 680, fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, s(2, 0.55 + 0.05 * i), 8) }}>
          {p} × {q}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 160 + 4 * 280 - 24, top: 664, width: 220, height: 90, borderRadius: 45, border: `6px solid ${OK}`, opacity: ease(f, s(2, 0.8), 10) }} />
      <Tag x={160 + 4 * 280 + 220} y={676} start={s(2, 0.85)} color={OK} size={44}>count once</Tag>
      <SignOff start={s(3, 0.1)} text="Try area = perimeter next!" />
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

// ---------- thumbnail: a generic a × b rectangle and "Area = 3 × Perimeter" ----------
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[<span key="a" style={{ fontSize: 88 }}>How Many</span>, <span key="b" style={{ color: ERR, fontSize: 82 }}>Rectangles?</span>]}
  >
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      {[[60, 40, 150, 90, -12], [450, 20, 170, 120, 10], [40, 330, 120, 140, 8]].map(([x, y, w, h, r], i) => (
        <g key={i} transform={`rotate(${r} ${x + w / 2} ${y + h / 2})`} opacity={0.5}>
          <rect x={x} y={y} width={w} height={h} rx={8} fill="#fff" stroke={C.muted} strokeWidth={6} strokeDasharray="14 10" />
          <text x={x + w / 2} y={y + h / 2 + 22} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.muted}>?</text>
        </g>
      ))}
      <rect x={140} y={130} width={400} height={220} rx={10} fill="rgba(60,131,246,0.22)" stroke={AMB} strokeWidth={12} />
      <text x={340} y={105} textAnchor="middle" fontSize={84} fontWeight={900} fontStyle="italic" fill={GRN}>b</text>
      <text x={95} y={262} textAnchor="middle" fontSize={84} fontWeight={900} fontStyle="italic" fill={VIO}>a</text>
      <rect x={20} y={430} width={640} height={110} rx={55} fill={C.card} stroke={BLU} strokeWidth={6} />
      <text x={340} y={503} textAnchor="middle" fontSize={56} fontWeight={900} fill={BLU}>
        Area = <tspan fill={AMB}>3</tspan> × Perimeter
      </text>
    </svg>
  </ThumbFrame>
);
