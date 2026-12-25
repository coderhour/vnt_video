import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at as Z, type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Chip, Label, NEVER, Pieces, RED, SUC, VIO, GRN } from '../2026-11-15-abcabc-div-88/parts';

export const SLUG = '2026-12-24-four-in-a-row-under-1000';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---- number tiles
const TS = 124, TW = 104, TH = 84, X0 = 260;
const tx = (i: number) => X0 + i * TS;
const cx = (i: number) => tx(i) + TW / 2;

type Tp = { x: number; y: number; txt?: React.ReactNode; t: number; end?: number; strike?: number; lit?: number; q?: boolean; dashed?: boolean; alt?: React.ReactNode; altT?: number; bad?: number; grey?: number; w?: number; fs?: number };
const T: React.FC<Tp> = ({ x, y, txt, t, end, strike = NEVER, lit = NEVER, q, dashed, alt, altT = NEVER, bad = NEVER, grey = NEVER, w = TW, fs = 52 }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0) return null;
  const s = Math.max(ease(f, strike, 10), ease(f, bad, 10));
  const l = ease(f, lit, 10), a = ease(f, altT, 10), g = ease(f, grey, 10);
  const col = s > 0.5 ? RED : l > 0.5 ? '#fff' : q ? VIO : g > 0.5 ? C.muted : C.ink;
  const bc = l > 0.5 ? SUC : s > 0.5 ? RED : q ? VIO : C.line;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: TH, boxSizing: 'border-box', opacity: o * (1 - 0.4 * Math.max(s, g)), transform: `translateY(${(1 - o) * 14}px)`, background: l > 0.5 ? SUC : s > 0.5 || g > 0.5 ? '#eceef4' : dashed ? 'transparent' : '#fff', border: `4px ${dashed && l <= 0.5 ? 'dashed' : 'solid'} ${bc}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 800, color: col, boxShadow: dashed ? undefined : '0 4px 14px rgba(30,40,80,0.08)' }}>
      <span style={{ opacity: 1 - a, position: 'absolute' }}>{txt}</span>
      {alt !== undefined && <span style={{ opacity: a, position: 'absolute' }}>{alt}</span>}
      {strike < NEVER && s > 0 && <div style={{ position: 'absolute', left: -4, top: '50%', width: `${s * 100}%`, height: 7, marginTop: -3, borderRadius: 4, background: RED, transform: 'rotate(-8deg)' }} />}
    </div>
  );
};

/** Purple frame around a run of tiles; x slides (fraction of a tile) with `steps`, one ease per frame listed. */
const Run: React.FC<{ n: number; y: number; base: number; steps?: number[]; dir?: number; t: number; end?: number; color?: string; x0?: number; step?: number }> = ({ n, y, base, steps = [], dir = 1, t, end, color = VIO, x0 = X0, step = TS }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0) return null;
  const pos = base + steps.reduce((s, k) => s + dir * ease(f, k, 14), 0);
  return <div style={{ position: 'absolute', left: x0 + pos * step - 12, top: y - 14, width: (n - 1) * step + TW + 24, height: TH + 28, boxSizing: 'border-box', border: `7px solid ${color}`, borderRadius: 22, background: `${color}14`, opacity: o }} />;
};

const Plus: React.FC<{ x: number; y: number; t: number; end?: number; size?: number }> = ({ x, y, t, end, size = 56 }) => (
  <Label x={x} y={y} size={size} color={C.muted} start={t} end={end} w={60} align="center">+</Label>
);

// ---- the question
const CH = [247, 248, 249, 250, 332];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; show: (i: number) => number }> = ({ x, y, size = 56, show }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const o = ease(f, show(i), 10);
        return (
          <div key={c} style={{ opacity: o, transform: `translateY(${(1 - o) * 16}px)`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 20, padding: '8px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size: number; o?: number; hLess?: number; hFour?: number }> = ({ x, y, w, size, o = 1, hLess = NEVER, hFour = NEVER }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    How many whole numbers <Mark on={hLess}>less than 1000</Mark> can be written as the sum of <Mark on={hFour}>four consecutive positive integers</Mark>?
  </div>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => (
  <>
    {[0, 1, 2, 3].map((i) => (
      <T key={i} x={250 + i * 190} y={400} t={-30} dashed q w={140} txt="" />
    ))}
    {[0, 1, 2].map((i) => <Plus key={i} x={250 + i * 190 + 165} y={402} t={-30} size={64} />)}
    <Label x={1020} y={395} size={72} color={VIO} start={Z(scene, 0, 0.35)} w={220}>= ?</Label>
    <Chip x={1300} y={398} start={Z(scene, 0, 0.7)} color={RED} size={60}>{'< 1000'}</Chip>
  </>
);

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={150} y={140} w={1620} size={56} o={ease(f, Z(scene, 0, 0), 14)} hLess={Z(scene, 1, 0.55)} hFour={Z(scene, 2, 0.45)} />
      <ChoiceRow x={300} y={560} show={(i) => Z(scene, 3, 0.1 + 0.17 * i)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard x={150} y={140} w={1620} size={52} hLess={0} hFour={0} />
    {[4, 5, 6, 7].map((n, i) => (
      <T key={n} x={tx(i)} y={420} txt={n} t={Z(scene, 0, 0.2 + 0.12 * i)} />
    ))}
    <Chip x={tx(0)} y={550} start={Z(scene, 0, 0.7)} color={VIO} size={52}>positive: 1 or more</Chip>
    <Pieces x={tx(0)} y={680} size={72} pieces={[{ tex: '\\text{total} < 1000', t: Z(scene, 1, 0.2) }]} />
    <Pieces x={tx(0) + 700} y={680} size={72} pieces={[{ tex: '\\cancel{1000}', t: Z(scene, 1, 0.55), color: RED }]} />
  </>
);

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={150} y={140} w={1110} size={44} hLess={0} hFour={0} />
    <ChoiceRow x={150} y={470} size={44} show={() => -30} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-slide
const Sol1Slide: SceneComponent = ({ scene }) => {
  const s2 = Z(scene, 2, 0.35);
  const ys = 180;
  const hop = [Z(scene, 3, 0.35), Z(scene, 3, 0.6), Z(scene, 3, 0.8)];
  const more = [Z(scene, 4, 0.35), Z(scene, 4, 0.5), Z(scene, 4, 0.65), Z(scene, 4, 0.8)];
  const lst: [number, number][] = [[10, Z(scene, 0, 0.9)], [14, Z(scene, 3, 0.45)], [18, Z(scene, 3, 0.7)], [22, more[0]], [26, more[1]], [30, more[2]]];
  return (
    <>
      <T x={tx(-1)} y={ys} txt={0} t={Z(scene, 1, 0.1)} bad={Z(scene, 1, 0.4)} />
      {Array.from({ length: 12 }, (_, i) => (
        <T key={i} x={tx(i)} y={ys} txt={i + 1} t={Z(scene, 0, 0.05 + 0.03 * i)} />
      ))}
      <Run n={4} y={ys} base={0} steps={[s2]} t={Z(scene, 0, 0.1)} />
      {[1, 2, 3, 4].map((i) => (
        <Chip key={i} x={cx(i) - 5} w={104} y={ys + 128} start={Z(scene, 2, 0.5 + 0.06 * i)} end={Z(scene, 3, 0.1)} color={AMBER} size={48}>+1</Chip>
      ))}
      <Chip x={cx(2.5) + 0} w={160} y={ys + 128} start={Z(scene, 3, 0.1)} end={Z(scene, 5, 0)} color={RED} solid size={56}>+4</Chip>
      <Pieces x={960} w={900} y={ys + 240} size={72} pieces={[{ tex: '1+2+3+4=10', t: Z(scene, 0, 0.3), end: s2 }]} />
      <Pieces x={960} w={900} y={ys + 240} size={72} pieces={[{ tex: '2+3+4+5', t: Z(scene, 2, 0.6), end: Z(scene, 3, 0.4) }]} />
      <Pieces x={960} w={900} y={ys + 240} size={72} pieces={[{ tex: '2+3+4+5=14', t: Z(scene, 3, 0.4) }]} />
      <Chip x={cx(0) + 80} y={600} start={Z(scene, 1, 0.75)} color={SUC} size={52} end={Z(scene, 2, 0.4)}>smallest</Chip>
      <Label x={60} y={612} size={48} color={C.muted} start={Z(scene, 3, 0.2)} w={190}>totals</Label>
      {lst.map(([n, t], i) => (
        <Chip key={n} x={cx(i)} w={112} y={600} start={t} color={i === 0 ? SUC : VIO} size={48} style={{ padding: '4px 10px' }}>{n}</Chip>
      ))}
      <Label x={cx(6) + 60} y={604} size={64} color={C.muted} start={more[3]} w={80}>…</Label>
      {[0, 1, 2].map((i) => (
        <svg key={i} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(useCurrentFrame(), Z(scene, 5, 0.2 + 0.25 * i), 14) }} width={1920} height={1080}>
          <line x1={cx(i)} y1={ys + TH + 12} x2={cx(i)} y2={592} stroke={GRN} strokeWidth={7} strokeLinecap="round" />
        </svg>
      ))}
      <Label x={cx(0)} y={700} size={52} color={SUC} start={Z(scene, 4, 0.6)} w={1100}>each bigger than the last: no repeats</Label>
      <Label x={cx(0)} y={770} size={52} color={VIO} start={Z(scene, 5, 0.6)} w={1200}>one total for each starting number</Label>
      {hop.map((t, i) => (
        <Label key={i} x={cx(i) + 62} y={540} size={48} color={VIO} start={t} w={90} align="center">+4</Label>
      ))}
    </>
  );
};
const AMBER = C.amber;

// ============================================================ sol1-top
const QX1 = 850, QX2 = 1310;
const K0 = 460, KS = 150;
const kx = (k: number) => K0 + k * KS;
const Sol1Top: SceneComponent = ({ scene }) => {
  const y = 400;
  const slide = Z(scene, 3, 0.1);
  const nums = [248, 249, 250, 251, 252];
  return (
    <>
      <Pieces x={960} w={900} y={110} size={80} pieces={[{ tex: '1000 \\div 4 = 250', t: Z(scene, 0, 0.3) }]} />
      <Chip x={(kx(1) + kx(4) + TW) / 2} w={200} y={y - 105} start={Z(scene, 1, 0.5)} color={VIO} size={56} solid>250</Chip>
      <T x={kx(0)} y={y} txt="?" t={Z(scene, 3, 0.1)} q dashed alt={248} altT={Z(scene, 5, 0.1)} lit={Z(scene, 5, 0.1)} />
      {[1, 2, 3, 4].map((k) => (
        <T key={k} x={kx(k)} y={y} txt="?" q dashed t={Z(scene, 1, 0.55 + 0.08 * k)} alt={nums[k]} altT={Z(scene, 2, 0.15 + 0.1 * k)} grey={k === 4 ? slide : NEVER} lit={k === 3 ? NEVER : NEVER} />
      ))}
      <Run n={4} y={y} base={1} steps={[slide]} dir={-1} t={Z(scene, 2, 0.05)} x0={K0} step={KS} />
      <Pieces x={960} w={1300} y={y + 150} size={68} pieces={[{ tex: '249+250+251+252=', t: Z(scene, 2, 0.5), end: slide }, { tex: '1002', t: Z(scene, 2, 0.8), color: RED, end: slide }]} />
      <Pieces x={960} w={1300} y={y + 150} size={68} pieces={[{ tex: '1002 - 4 =', t: Z(scene, 3, 0.45) }, { tex: '998', t: Z(scene, 3, 0.7), box: GRN }]} />
      <Pieces x={190} y={700} size={64} pieces={[{ tex: '\\text{starts: } 1,\\ 2,\\ 3,\\ \\dots,', t: Z(scene, 4, 0.4) }, { tex: '?', t: Z(scene, 4, 0.7), box: VIO, end: Z(scene, 5, 0.1) }]} />
      <Pieces x={QX1} y={700} size={64} pieces={[{ tex: '248', t: Z(scene, 5, 0.1), box: GRN }]} />
      <Answer x={1600} y={650} value="248" start={Z(scene, 5, 0.9)} chime={CHIME} />
      <Chip x={1600} w={300} y={430} start={Z(scene, 5, 0.1)} color={SUC} size={52} solid>choice B</Chip>
      <Label x={kx(0)} y={y + 100} size={48} color={SUC} start={Z(scene, 6, 0.1)} w={600}>the last run</Label>
    </>
  );
};

// ============================================================ sol2
const Sol2: SceneComponent = ({ scene }) => {
  const ds: [number, number, number][] = [[10, 300, 0.45], [14, 470, 0.55], [18, 640, 0.65], [22, 810, 0.75]];
  const dy = 270;
  return (
    <>
      {ds.map(([n, x, p], i) => (
        <Chip key={n} x={x} w={130} y={dy} start={Z(scene, 0, p)} color={i === 0 ? SUC : VIO} size={52} solid={i === 0 && false} style={{ padding: '4px 8px' }}>{n}</Chip>
      ))}
      {[0, 1, 2].map((i) => (
        <Label key={i} x={ds[i][1] + 85} y={dy - 80} size={48} color={AMBER} start={Z(scene, 0, 0.6 + 0.1 * i)} w={110} align="center">+4</Label>
      ))}
      <Label x={950} y={dy - 10} size={64} color={C.muted} start={Z(scene, 0, 0.85)} w={100} align="center">…</Label>
      <Chip x={1450} w={160} y={dy} start={Z(scene, 2, 0.5)} color={RED} solid size={52} style={{ padding: '4px 8px' }}>998</Chip>
      <Label x={1450} w={400} align="center" y={dy - 75} size={48} color={C.muted} start={Z(scene, 2, 0.7)}>last one under 1000</Label>
      <Pieces x={1650} w={300} y={dy + 130} size={48} pieces={[{ tex: '996+2=998', t: Z(scene, 2, 0.6) }]} />
      <Pieces x={1650} w={300} y={dy + 200} size={48} pieces={[{ tex: '1000+2', t: Z(scene, 2, 0.8), color: RED }]} />
      <Pieces x={190} y={370} size={72} pieces={[{ tex: '10 = 8 + 2', t: Z(scene, 1, 0.3) }]} />
      <Chip x={700} y={380} start={Z(scene, 1, 0.55)} color={VIO} size={48}>2 more than a multiple of 4</Chip>
      <Pieces x={190} y={480} size={72} pieces={[{ tex: '998 - 10 = 988', t: Z(scene, 3, 0.4) }]} />
      <Pieces x={190} y={590} size={72} pieces={[{ tex: '988 \\div 4 = 247', t: Z(scene, 4, 0.4) }]} />
      <Label x={900} y={604} size={52} color={C.muted} start={Z(scene, 4, 0.7)} w={300}>steps</Label>
      <Pieces x={190} y={700} size={72} pieces={[{ tex: '247 + 1 = 248', t: Z(scene, 5, 0.55), box: GRN }]} />
      <Chip x={1050} y={712} start={Z(scene, 6, 0.55)} color={VIO} size={48}>first, last, step</Chip>
    </>
  );
};

// ============================================================ traps
const TrapCard: React.FC<{ x: number; y: number; start: number; letter: string; num: string; children: React.ReactNode }> = ({ x, y, start, letter, num, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 800, height: 130, boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: 'rgba(239,67,67,0.08)', border: `5px solid ${RED}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px', fontWeight: 800, fontSize: 52, whiteSpace: 'nowrap' }}>
      <span style={{ color: C.muted, fontSize: 44 }}>{letter}</span>
      <span style={{ color: RED, fontSize: 68, fontWeight: 900 }}>{num}</span>
      <span>{children}</span>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapCard x={150} y={132} start={Z(scene, 0, 0.1)} letter="A" num="247">one start short</TrapCard>
    {[246, 247, 248].map((n, i) => (
      <T key={n} x={150 + i * TS} y={278} txt={n} w={112} fs={48} t={Z(scene, 0, 0.5 + 0.1 * i)} grey={n === 248 ? Z(scene, 0, 0.8) : NEVER} />
    ))}
    <Chip x={150} y={392} start={Z(scene, 1, 0.3)} color={RED} size={48}>247 steps</Chip>
    <Chip x={520} y={392} start={Z(scene, 1, 0.6)} color={SUC} size={48}>248 totals</Chip>
    <TrapCard x={150} y={500} start={Z(scene, 2, 0.1)} letter="C" num="249">starts at zero</TrapCard>
    {[0, 1, 2, 3].map((n) => (
      <T key={n} x={150 + n * TS} y={660} txt={n} w={112} fs={48} t={Z(scene, 2, 0.5 + 0.08 * n)} bad={n === 0 ? Z(scene, 2, 0.85) : NEVER} />
    ))}
    <TrapCard x={970} y={132} start={Z(scene, 3, 0.1)} letter="D" num="250"><Tex tex="1000 \div 4" size={52} /></TrapCard>
    {[250, 251, 252, 253].map((n, i) => (
      <T key={n} x={970 + i * TS} y={278} txt={n} w={112} fs={48} t={Z(scene, 4, 0.2 + 0.08 * i)} />
    ))}
    <Chip x={970} y={392} start={Z(scene, 4, 0.6)} color={RED} size={52} solid>{'> 1000'}</Chip>
    <TrapCard x={970} y={500} start={Z(scene, 5, 0.1)} letter="E" num="332">runs of three</TrapCard>
    {[0, 1, 2].map((i) => (
      <T key={i} x={970 + i * TS} y={660} txt="?" q dashed w={112} t={Z(scene, 5, 0.45 + 0.1 * i)} />
    ))}
    <Chip x={970 + 3 * TS + 10} y={668} start={Z(scene, 5, 0.8)} color={RED} size={48}>3, not 4</Chip>
  </>
);

// ============================================================ variant
const VarCard: React.FC<{ x: number; y: number; w: number; size: number; s1: number; s2: number; o?: number }> = ({ x, y, w, size, s1, s2, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    How many whole numbers <Mark on={s1}>less than 500</Mark> can be written as the sum of <Mark on={s2}>SIX consecutive positive integers</Mark>?
  </div>
);
const SixBlank: React.FC<{ x: number; y: number; t: (i: number) => number }> = ({ x, y, t }) => (
  <>
    {[0, 1, 2, 3, 4, 5].map((i) => <T key={i} x={x + i * TS} y={y} dashed q txt="" t={t(i)} />)}
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VarCard x={150} y={140} w={1620} size={56} s1={Z(scene, 0, 0.7)} s2={Z(scene, 1, 0.45)} o={ease(f, Z(scene, 0, 0.1), 14)} />
      <SixBlank x={300} y={500} t={(i) => Z(scene, 1, 0.5 + 0.06 * i)} />
      <Chip x={1100} y={510} start={Z(scene, 1, 0.8)} color={RED} size={56}>{'< 500'}</Chip>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarCard x={150} y={140} w={1110} size={44} s1={0} s2={0} />
    <SixBlank x={150} y={480} t={() => 0} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VariantAnswer: SceneComponent = ({ scene }) => {
  const ys = 150;
  const s1 = Z(scene, 1, 0.3);
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => (
        <T key={i} x={tx(i)} y={ys} txt={i + 1} t={Z(scene, 0, 0.1 + 0.04 * i)} />
      ))}
      <Run n={6} y={ys} base={0} steps={[s1]} t={Z(scene, 0, 0.3)} />
      <Pieces x={960} w={1200} y={ys + 240} size={64} pieces={[{ tex: '1+2+3+4+5+6=21', t: Z(scene, 0, 0.5), end: Z(scene, 2, 0.1) }]} />
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <Chip key={i} x={cx(i) - 5} w={104} y={ys + 128} start={Z(scene, 1, 0.45 + 0.06 * i)} end={Z(scene, 1, 0.8)} color={AMBER} size={48}>+1</Chip>
      ))}
      <Chip x={cx(3.5)} w={160} y={ys + 128} start={Z(scene, 1, 0.8)} color={RED} solid size={52}>+6</Chip>
      <Pieces x={190} y={ys + 240} size={64} pieces={[{ tex: '21 = 18 + 3', t: Z(scene, 2, 0.3) }]} />
      <Chip x={800} y={ys + 248} start={Z(scene, 2, 0.6)} color={VIO} size={48}>3 more than a multiple of 6</Chip>
      <Pieces x={190} y={ys + 350} size={64} pieces={[{ tex: '492 + 3 = 495', t: Z(scene, 3, 0.5) }]} />
      <Pieces x={900} y={ys + 350} size={52} pieces={[{ tex: '498 + 3 = 501', t: Z(scene, 3, 0.8), color: RED }]} />
      <Chip x={1450} y={ys + 360} start={Z(scene, 3, 0.8)} color={RED} size={48}>too big</Chip>
      <Pieces x={190} y={ys + 460} size={64} pieces={[{ tex: '495 - 21 = 474', t: Z(scene, 4, 0.2) }]} />
      <Pieces x={190} y={ys + 570} size={64} pieces={[{ tex: '474 \\div 6 = 79', t: Z(scene, 4, 0.7) }]} />
      <Label x={740} y={ys + 582} size={48} color={C.muted} start={Z(scene, 4, 0.85)} w={200}>steps</Label>
      <Pieces x={1000} y={ys + 570} size={64} pieces={[{ tex: '79 + 1 =', t: Z(scene, 5, 0.3) }, { tex: '?', t: Z(scene, 5, 0.6), box: VIO, end: Z(scene, 6, 0.1) }]} />
      <Pieces x={QX2} y={ys + 570} size={64} pieces={[{ tex: '80', t: Z(scene, 6, 0.1), box: GRN }]} />
      <Answer x={1560} y={ys + 470} value="80" start={Z(scene, 6, 0.9)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const y = 250;
  const st = [Z(scene, 0, 0.3), Z(scene, 0, 0.5), Z(scene, 0, 0.7)];
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => (
        <T key={i} x={tx(i)} y={y} txt={i + 1} t={Z(scene, 0, 0.05 + 0.03 * i)} />
      ))}
      <Run n={4} y={y} base={0} steps={st} t={Z(scene, 0, 0.1)} />
      {[0, 1, 2].map((i) => (
        <Chip key={i} x={cx(i * 1 + 2.5)} w={120} y={y + 130} start={st[i] + 4} end={i < 2 ? st[i + 1] + 4 : undefined} color={RED} solid size={52}>+4</Chip>
      ))}
      <Chip x={tx(0)} y={560} start={Z(scene, 1, 0.2)} color={VIO} size={56}>count the starts</Chip>
      <Label x={tx(0) + 560} y={570} size={52} color={C.muted} start={Z(scene, 1, 0.55)} w={100}>or</Label>
      <Chip x={tx(0) + 700} y={560} start={Z(scene, 1, 0.6)} color={SUC} size={56}>count the steps + 1</Chip>
      <SignOff start={Z(scene, 2, 0.5)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-slide': Sol1Slide, 'sol1-top': Sol1Top, sol2: Sol2,
  traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: four blank tiles joined by "+" and "< 1000". No numbers, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">How Many</span>, <span key="b" style={{ color: C.red }}>Sums?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 480 }}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: 'absolute', left: i * 175, top: 60, width: 110, height: 170, boxSizing: 'border-box', background: '#fff', border: `8px dashed ${C.violet}`, borderRadius: 26 }} />
      ))}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: i * 175 + 110, top: 100, width: 65, fontSize: 90, fontWeight: 900, color: C.muted, textAlign: 'center', lineHeight: '90px' }}>+</div>
      ))}
      <div style={{ position: 'absolute', left: 150, top: 300, background: C.red, color: '#fff', fontSize: 110, fontWeight: 900, padding: '0 40px', borderRadius: 999, whiteSpace: 'nowrap' }}>{'< 1000'}</div>
    </div>
  </ThumbFrame>
);
