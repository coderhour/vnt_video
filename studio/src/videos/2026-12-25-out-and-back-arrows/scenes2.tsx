import { Fragment } from 'react';
import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { NEVER, Arr, CEN4, CEN5, Card, Chime, Chip, Discs, GRN, L, Lbl, LinkIcon, Lock, Mk, POS4, POS5, RED, TICK, TexRow, VIO, win } from './parts';

const c4 = POS4;
const swap = (t: number, t2: number, end?: number, col = VIO) => (
  <>
    <Arr a={c4[1]} b={c4[2]} cen={CEN4} bow={20} start={t} end={end} color={col} w={10} />
    <Arr a={c4[2]} b={c4[1]} cen={CEN4} bow={20} start={t2} end={end} color={col} w={10} />
  </>
);

// ============================================================ sol2-self
export const Self: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.1), t2 = L(scene, 2, 0.1), t3 = L(scene, 3, 0.1), t4 = L(scene, 4, 0.4);
  const cnt = f >= t4 ? 256 : 0;
  const tx = 1000, ty = 100, ts = 27;
  return (
    <>
      <Discs pos={c4} st={{ 1: { ring: VIO, ringT: L(scene, 0, 0.3), ring2: GRN, ring2T: t2 + 20 }, 2: { ring: VIO, ringT: L(scene, 0, 0.3) } }} all={{ glowT: L(scene, 0, 0.3) }} />
      {swap(L(scene, 0, 0.1), L(scene, 0, 0.25), t2)}
      <LinkIcon x={1000} y={ty + 40} start={L(scene, 0, 0.35)} end={t1} size={1.6} />
      <Lbl x={1260} y={ty + 40} start={L(scene, 0, 0.5)} end={t1} size={110} color={VIO} weight={900} w={200}>?</Lbl>
      {/* wall of 256 tiles */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {range(256).map((i) => {
          const o = ease(f, t1 + (i % 16) * 0.7 + Math.floor(i / 16) * 1.1, 6);
          if (o <= 0) return null;
          return <rect key={i} x={tx + (i % 16) * ts} y={ty + Math.floor(i / 16) * ts} width={ts - 5} height={ts - 5} rx={4} fill="#fff" stroke="#c9cfdd" strokeWidth={2} opacity={o} />;
        })}
      </svg>
      <Lbl x={tx} y={ty + 16 * ts + 20} start={t1 + 20} size={52} w={800} color={cnt ? GRN : C.ink}>good numbers: {cnt}</Lbl>
      <Arr a={c4[1]} b={c4[1]} cen={CEN4} start={t2} color={GRN} w={10} />
      <Lock x={c4[1][0] - 40} y={c4[1][1] - 60} start={t2 + 18} end={L(scene, 3, 0)} />
      <Lbl x={480} y={430} w={400} align="center" start={t4} size={44} color={GRN}>pointing to itself</Lbl>
      {[2, 3, 4].map((n) => (
        <Lbl key={n} x={c4[n][0]} y={c4[n][1] + (n === 2 ? -150 : 70)} w={280} align="center" start={t3 + n * 4} size={48} color={VIO}>4 choices</Lbl>
      ))}
      <TexRow x={tx} y={ty + 16 * ts + 100} tex="4\times4\times4=64" start={L(scene, 3, 0.5)} size={60} />
      <TexRow x={tx} y={ty + 16 * ts + 190} tex="4\times64=256" start={L(scene, 4, 0.1)} size={60} color={GRN} glow={t4} />
    </>
  );
};

// ============================================================ sol2-swap
const PAIRS: [number, number][] = [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
export const SwapScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tl = L(scene, 1, 0.12), step = Math.round(scene.lines[1].frames * 0.12);
  const t2 = L(scene, 2, 0.1), t3 = L(scene, 3, 0.1), t4 = L(scene, 4, 0.12), t5 = L(scene, 5, 0.1), t6 = L(scene, 6, 0);
  const label = ['1–2', '1–3', '1–4', '2–3', '2–4', '3–4'];
  const lx = [0, 120, 240, 360, 480, 600];
  const ring = (n: number) => PAIRS.map(([a, b], i) => (a === n || b === n ? tl + i * step : -1)).filter((x) => x >= 0);
  void ring;
  return (
    <>
      <Discs pos={c4} st={Object.fromEntries([1, 2, 3, 4].map((n) => {
        const i = Math.floor((f - tl) / step);
        const col = f >= tl && i < PAIRS.length && PAIRS[i].includes(n) ? VIO : f >= t3 && n <= 2 ? GRN : undefined;
        return [n, { ring: col, ringT: col ? 0 : undefined, glowT: n <= 2 ? t3 : undefined }];
      }))} />
      {/* L1: pair highlight sweeps through the list */}
      {PAIRS.map(([a, b], i) => (
        <Arr key={i} a={c4[a]} b={c4[b]} cen={CEN4} rb={54} start={tl + i * step} end={tl + (i + 1) * step - 2} color={VIO} w={12} op={0.55} bow={0} />
      ))}
      {label.map((s, i) => <Lbl key={s} x={1000 + lx[i]} y={110} w={140} start={tl + i * step} end={t2} size={56} color={VIO}>{s}</Lbl>)}
      <Lbl x={1000} y={210} start={tl + 5 * step + 20} end={t2} size={56} color={VIO} w={500}>6 pairs</Lbl>
      {/* L2.. : the 1-2 swap locked */}
      {swap(t2, t2 + 6, t6)}
      <Lock x={c4[1][0] - 70} y={c4[1][1] - 70} start={t2 + 10} end={t6} />
      <Lock x={c4[2][0] + 70} y={c4[2][1] - 70} start={t2 + 14} end={t6} />
      {[3, 4].map((n) => <Lbl key={n} x={c4[n][0]} y={c4[n][1] + 70} w={280} align="center" start={t2 + 24} end={t6} size={48} color={VIO}>4 choices</Lbl>)}
      <TexRow x={1000} y={90} tex="4\times4=16" start={t2 + 30} end={t6} size={52} />
      <Lbl x={480} y={380} w={800} align="center" start={t3} end={t6} size={48} color={GRN}>2 good numbers in a swap</Lbl>
      <TexRow x={1000} y={190} tex="6\times16\times2=192" start={L(scene, 3, 0.45)} end={t6} size={52} />
      <TexRow x={1000} y={290} tex="256+192=448" start={t4} end={t6} size={52} />
      <TexRow x={1000} y={390} tex="\dfrac{448}{256}" start={L(scene, 4, 0.55)} end={t6} size={52} />
      <TexRow x={1000} y={590} tex="\dfrac{448\div64}{256\div64}=\dfrac74" start={t5} end={t6} size={52} color={GRN} glow={t5} />
      <LinkIcon x={1700} y={420} start={t5} end={t6} size={1} ok={L(scene, 5, 0.75)} />
      <Chime at={L(scene, 5, 0.86)} />
      <Card x={1000} y={170} w={840} size={56} start={t6} color={VIO}>One number: quick</Card>
      <Card x={1000} y={330} w={840} size={56} start={L(scene, 6, 0.35)} color={GRN}>Count all: double check</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const cards: { t: number; end: number; letter: string; tex: string; note: string }[] = [
    { t: L(scene, 0, 0.3), end: L(scene, 1, 0.1), letter: 'A', tex: '4\\times\\dfrac14=1', note: 'swaps missing' },
    { t: L(scene, 1, 0.3), end: L(scene, 2, 0.1), letter: 'B', tex: '4\\left(\\dfrac14+\\dfrac14\\cdot\\dfrac14\\right)=\\dfrac54', note: 'only 1 partner' },
    { t: L(scene, 2, 0.3), end: L(scene, 3, 0.1), letter: 'C', tex: '4\\left(\\dfrac14+\\dfrac24\\cdot\\dfrac14\\right)=\\dfrac32', note: 'only 2 partners' },
    { t: L(scene, 3, 0.3), end: NEVER, letter: 'E', tex: '4\\left(\\dfrac14+\\dfrac34\\cdot\\dfrac13\\right)=2', note: 'arrows can share a target' },
  ];
  const SY = 130;
  const tE = L(scene, 4, 0.1);
  const t1 = L(scene, 1, 0.1), t1b = L(scene, 1, 0.65), t2 = L(scene, 2, 0.1), t3 = L(scene, 3, 0.1);
  const eA = L(scene, 1, 0), eB = L(scene, 2, 0), eC = L(scene, 3, 0);
  return (
    <>
      <Discs pos={c4} st={{
        1: { ring: VIO, ringT: t1, },
        2: { ring: VIO, ringT: t1, ring2: RED, ring2T: t3 },
        3: { dimT: t1, dimEnd: t1b, ring: VIO, ringT: t1b },
        4: { dimT: t1, dimEnd: t1b, ring: VIO, ringT: t1b },
      }} />
      <Arr a={c4[1]} b={c4[1]} cen={CEN4} start={L(scene, 0, 0.1)} end={eA} color={RED} w={9} />
      <Lbl x={480} y={745} w={800} align="center" start={L(scene, 0, 0.5)} end={eA} size={48} color={RED}>swaps missing</Lbl>
      {swap(t1, t1 + 6, eB)}
      <Lbl x={480} y={745} w={800} align="center" start={t1} end={eB} size={48} color={VIO}>1 partner, but there are 3</Lbl>
      <Arr a={c4[1]} b={c4[3]} cen={CEN4} start={t2} end={eC} color={VIO} w={6} op={0.6} />
      <Arr a={c4[1]} b={c4[2]} cen={CEN4} start={t2} end={eC} color={VIO} w={6} op={0.6} />
      <Lbl x={480} y={745} w={800} align="center" start={t2} end={eC} size={48} color={VIO}>only 2 of the 3 partners</Lbl>
      <Arr a={c4[1]} b={c4[2]} cen={CEN4} start={t3} color={RED} w={10} />
      <Arr a={c4[3]} b={c4[2]} cen={CEN4} start={t3 + 8} color={RED} w={10} />
      <Lbl x={480} y={745} w={800} align="center" start={t3 + 20} size={48} color={RED}>"not allowed?"</Lbl>
      <Mk x={760} y={140} ok start={tE + 40} size={64} />
      {cards.map((c) => (
        <Fragment key={c.letter}>
          <Card x={1000} y={SY} w={880} h={c.letter === 'E' ? 400 : 250} start={c.t} end={c.end} color={RED}>
            <Lbl x={22} y={12} start={c.t} end={c.end} size={44} color={RED} w={800}>{c.letter}: {c.note}</Lbl>
          </Card>
          {c.letter !== 'E' && <TexRow x={1030} y={SY + 85} tex={c.tex} start={c.t + 6} end={c.end} size={52} />}
        </Fragment>
      ))}
      <TexRow x={1030} y={SY + 85} tex={cards[3].tex} start={cards[3].t + 6} end={tE + 14} size={52} />
      <TexRow x={1030} y={SY + 85} tex="4\left(\dfrac14+\dfrac34\cdot\cancel{\dfrac13}\right)=2" start={tE + 14} size={52} />
      <TexRow x={1340} y={SY + 255} tex="\dfrac14" start={tE + 30} size={52} color={GRN} />
      <Lbl x={1430} y={SY + 285} start={tE + 30} size={48} color={GRN} w={420}>1 of 4 targets</Lbl>
    </>
  );
};

// ============================================================ variant
const Pent: React.FC<{ st?: Parameters<typeof Discs>[0]['st'] }> = ({ st }) => <Discs pos={POS5} r={48} st={st} />;
const a5 = (a: number, b: number, t: number, o: Partial<React.ComponentProps<typeof Arr>> = {}) => <Arr key={`${a}${b}${t}`} a={POS5[a]} b={POS5[b]} cen={CEN5} r={48} start={t} {...o} />;
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Pent />
    <TexRow x={1000} y={160} tex="f(f(x))=x" start={L(scene, 0, 0.5)} size={80} />
    <Lbl x={980} y={310} start={L(scene, 0, 0.8)} size={48} w={880}>Random f from {'{1, 2, 3, 4, 5}'} to itself</Lbl>
    <Lbl x={980} y={380} start={L(scene, 0, 0.8)} size={48} w={880}>Expected count of x with f(f(x)) = x?</Lbl>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Pent />
    <TexRow x={1000} y={120} tex="f(f(x))=x" start={0} size={72} />
    <Lbl x={980} y={240} start={0} size={48} w={880}>Random f from {'{1, 2, 3, 4, 5}'} to itself</Lbl>
    <Lbl x={980} y={310} start={0} size={48} w={880}>Expected count of x with f(f(x)) = x?</Lbl>
    <Countdown scene={scene} seconds={5} x={1430} y={640} tick={TICK} />
  </>
);

// ============================================================ variant-ans
export const VariantAns: SceneComponent = ({ scene }) => {
  const tA = L(scene, 1, 0.1);
  return (
    <>
      <Pent st={{ 1: { ring: VIO, ringT: 0 } }} />
      {a5(1, 1, L(scene, 0, 0.2), { color: GRN, w: 10, end: tA })}
      {a5(1, 2, tA, { color: VIO, w: 10, bow: 20 })}
      {a5(2, 1, tA + 12, { color: VIO, w: 10, bow: 20 })}
      <TexRow x={1000} y={80} tex="\dfrac15" start={L(scene, 0, 0.5)} size={48} color={GRN} />
      <TexRow x={1000} y={245} tex="\dfrac45\times\dfrac15=\dfrac4{25}" start={L(scene, 1, 0.6)} size={48} color={VIO} />
      <TexRow x={1000} y={405} tex="\dfrac15=\dfrac5{25}" start={L(scene, 2, 0.15)} size={48} color={GRN} />
      <TexRow x={1000} y={545} tex="\dfrac5{25}+\dfrac4{25}=\dfrac9{25}" start={L(scene, 2, 0.6)} size={48} />
      <TexRow x={1000} y={690} tex="5\times\dfrac9{25}=\dfrac{45}{25}" start={L(scene, 3, 0.2)} size={48} />
      <TexRow x={1000} y={780} tex="=\dfrac95" start={L(scene, 3, 0.78)} size={48} color={GRN} glow={L(scene, 3, 0.78)} />
      <Chime at={L(scene, 3, 0.86)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Discs pos={c4} only={[1, 2]} st={{ 1: { ring: GRN, ringT: L(scene, 1, 0.2) }, 2: { ring: GRN, ringT: L(scene, 1, 0.2) } }} />
    {swap(L(scene, 1, 0.1), L(scene, 1, 0.2), undefined, GRN)}
    <LinkIcon x={405} y={330} start={L(scene, 1, 0.4)} ok={L(scene, 1, 0.7)} size={1.1} />
    <Card x={1000} y={130} w={860} size={54} start={L(scene, 0, 0.1)} color={VIO}>1. each item's chance</Card>
    <Card x={1000} y={290} w={860} size={54} start={L(scene, 0, 0.4)} color={VIO}>2. add them up</Card>
    <TexRow x={1000} y={470} tex="4\times\dfrac7{16}=\dfrac74" start={L(scene, 0, 0.7)} size={56} color={GRN} />
    <SignOff start={L(scene, 2, 0.1)} text="Now go and try that variant again without me!" />
  </>
);
void win;
