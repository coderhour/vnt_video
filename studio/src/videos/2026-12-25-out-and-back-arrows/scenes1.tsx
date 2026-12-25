import { Fragment } from 'react';
import { useCurrentFrame } from 'remotion';
import { range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Arr, CEN4, Card, Chime, Chip, Discs, GRN, Hl, L, Lbl, Mk, Pills, POS4, RED, TICK, TexRow, Tok, VIO, win, ARROW } from './parts';

const A = (a: number, b: number, scene: Parameters<SceneComponent>[0]['scene'], t: number, over: Partial<React.ComponentProps<typeof Arr>> = {}) => (
  <Arr key={`${a}-${b}-${t}`} a={POS4[a]} b={POS4[b]} cen={CEN4} start={t} {...over} />
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => (
  <>
    <Discs pos={POS4} />
    <TexRow x={1000} y={120} tex="f(f(x))=x" start={2} size={80} />
    <Lbl x={1000} y={300} start={L(scene, 0, 0.2)} size={150} color={C.ink} weight={900} w={300}>1 ?</Lbl>
    <Mk x={1330} y={340} ok={false} start={L(scene, 0, 0.55)} size={90} />
    <Lbl x={1000} y={510} start={L(scene, 0, 0.6)} size={64} color={RED} w={500}>wrong</Lbl>
    {A(1, 2, scene, L(scene, 1, 0.1))}
    <Lbl x={700} y={70} w={200} align="center" start={L(scene, 1, 0.4)} size={100} color={VIO} weight={900}>?</Lbl>
  </>
);

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const t = [L(scene, 3, 0.15), L(scene, 3, 0.45), L(scene, 3, 0.75), L(scene, 4, 0.1), L(scene, 4, 0.5)];
  return (
    <>
      <Card x={110} y={110} w={1700} size={50} start={0}>
        A function <i>f</i> from {'{1, 2, 3, 4}'} to {'{1, 2, 3, 4}'} is chosen at random, with <Hl on={L(scene, 1, 0.3)}>all 256</Hl> such functions equally likely. What is the <Hl on={L(scene, 2, 0.3)}>expected number</Hl> of <i>x</i> in {'{1, 2, 3, 4}'} with <Hl on={L(scene, 2, 0.5)}>f(f(x)) = x</Hl>?
      </Card>
      <Pills x={110} y={430} start={(i) => t[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = L(scene, 1, 0.04);
  const step = Math.round(scene.lines[1].frames * 0.15), hop = Math.round(step * 0.42);
  const rt = (i: number) => s0 + i * step + 2 * hop + 10;
  const rows: [number[], boolean, string][] = [[[1, 2, 1], true, '1 → 2 → 1'], [[2, 1, 2], true, '2 → 1 → 2'], [[3, 3, 3], true, '3 → 3 → 3'], [[4, 1, 2], false, '4 → 1 → 2']];
  const bows: Record<string, number> = { '1-2': 20, '2-1': 20 };
  const funcArrows: [number, number][] = [[1, 2], [2, 1], [3, 3], [4, 1]];
  void f;
  return (
    <>
      <Discs pos={POS4} st={{
        1: { ring: GRN, ringT: rt(0) }, 2: { ring: GRN, ringT: rt(1) }, 3: { ring: GRN, ringT: rt(2) },
        4: { ring: RED, ringT: rt(3) },
      }} />
      <Chip x={1000} y={110} start={L(scene, 0, 0.25)} color={VIO} size={50}>2 jumps → back to the start</Chip>
      {[1, 2, 3, 4].map((n) => {
        const d = POS4[n].map((v, k) => v - CEN4[k]);
        const l = Math.hypot(d[0], d[1]);
        const b: [number, number] = [POS4[n][0] + (d[0] / l) * 110, POS4[n][1] + (d[1] / l) * 110];
        return <Arr key={n} a={POS4[n]} b={b} cen={CEN4} rb={0} start={L(scene, 0, 0.5 + n * 0.1)} end={s0} w={6} color="#9aa3b5" />;
      })}
      {funcArrows.map(([a, b]) => A(a, b, scene, s0, { bow: bows[`${a}-${b}`] ?? 0 }))}
      {rows.map(([p, ok, label], i) => {
        const t0 = s0 + i * step;
        const g = (k: number) => p[k];
        return (
          <Fragment key={i}>
            <Tok a={POS4[g(0)]} b={POS4[g(1)]} cen={CEN4} bow={bows[`${g(0)}-${g(1)}`] ?? 0} start={t0} dur={hop} end={t0 + hop} color={ok ? GRN : RED} label={String(g(0))} />
            <Tok a={POS4[g(1)]} b={POS4[g(2)]} cen={CEN4} bow={bows[`${g(1)}-${g(2)}`] ?? 0} start={t0 + hop} dur={hop} end={t0 + 2 * hop} color={ok ? GRN : RED} label={String(g(0))} />
            <Lbl x={1000} y={210 + i * 100} start={t0 + 2 * hop} size={56} color={ok ? GRN : RED}>{label}</Lbl>
            <Mk x={1390} y={214 + i * 100} ok={ok} start={t0 + 2 * hop + 6} size={56} />
          </Fragment>
        );
      })}
      <Lbl x={480} y={745} w={700} align="center" start={s0 + 20} end={L(scene, 2, 0.6)} size={48} color={C.muted}>one of the 256</Lbl>
      <Chip x={1000} y={640} start={L(scene, 2, 0.1)} color={GRN} size={50}>3 good here</Chip>
      <Lbl x={1000} y={760} start={L(scene, 2, 0.6)} size={52} color={VIO} w={880}>average over all 256 = ?</Lbl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={110} y={90} w={1180} size={46} start={0}>
      A function <i>f</i> from {'{1, 2, 3, 4}'} to {'{1, 2, 3, 4}'} is chosen at random, all 256 equally likely. Expected number of <i>x</i> with f(f(x)) = x?
    </Card>
    <Pills x={110} y={420} start={() => 0} always w={214} gap={14} />
    <Countdown scene={scene} seconds={5} x={1570} y={540} tick={TICK} />
  </>
);

// ============================================================ sol1-ways
export const Ways: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const c = POS4;
  const faint = (a: number, b: number, t: number, end?: number, bow = 0) => <Arr key={`${a}${b}${t}`} a={c[a]} b={c[b]} cen={CEN4} start={t} end={end} color="#b7bfd1" w={6} bow={bow} />;
  const t1 = L(scene, 1, 0.1), tSelf = L(scene, 1, 0.62), t3 = L(scene, 3, 0.3), t3b = L(scene, 3, 0.75), t5 = L(scene, 5, 0.05);
  const e = L(scene, 3, 0);
  const e5 = L(scene, 5, 0);
  return (
    <>
      <Discs pos={c} st={{ 1: { ring: VIO, ringT: 0 } }} all={{ dimT: 4 }} only={[2, 3, 4]} />
      <Discs pos={c} only={[1]} st={{ 1: { ring: VIO, ringT: 0 } }} />
      {/* L1: four faint arrows from 1 */}
      {faint(1, 2, t1, e)}{faint(1, 3, t1, e)}{faint(1, 4, t1, e)}{faint(1, 1, t1, e)}
      <Arr a={c[1]} b={c[1]} cen={CEN4} start={tSelf} end={e} color={GRN} w={10} />
      <Lbl x={480} y={745} w={700} align="center" start={L(scene, 1, 0.3)} end={e} size={52} color={C.muted}>4 targets</Lbl>
      <Chip x={1000} y={110} start={L(scene, 2, 0)} color={GRN} size={52}>Way 1: stays home</Chip>
      <TexRow x={1560} y={95} tex="\dfrac14" start={L(scene, 2, 0.2)} size={52} color={GRN} />
      {/* L3: out and back */}
      <Arr a={c[1]} b={c[2]} cen={CEN4} bow={20} start={t3} color={VIO} w={10} />
      <Arr a={c[2]} b={c[1]} cen={CEN4} bow={20} start={t3b} color={VIO} w={10} end={e5} />
      <Chip x={1000} y={270} start={L(scene, 3, 0)} color={VIO} size={52}>Way 2: out and back</Chip>
      <Lbl x={1000} y={420} start={L(scene, 4, 0.55)} size={50} color={VIO} w={300}>leaves</Lbl>
      <TexRow x={1330} y={365} tex="\dfrac34" start={L(scene, 4, 0.55)} size={52} color={VIO} />
      {/* L5: four faint arrows from 2, only 2 -> 1 solid */}
      {faint(2, 3, t5)}{faint(2, 4, t5)}{faint(2, 2, t5)}
      <Arr a={c[2]} b={c[1]} cen={CEN4} bow={20} start={t5 + 4} color={VIO} w={10} />
      <Lbl x={1000} y={575} start={L(scene, 5, 0.3)} size={50} color={VIO} w={320}>comes back</Lbl>
      <TexRow x={1330} y={520} tex="\dfrac14" start={L(scene, 5, 0.3)} size={52} color={VIO} />
      <TexRow x={1000} y={685} tex="\dfrac34\times\dfrac14=\dfrac3{16}" start={L(scene, 6, 0.3)} size={52} glow={L(scene, 6, 0.3)} />
      {/* targets pulse on L4 */}
      {[2, 3, 4].map((n) => <Arr key={`p${n}`} a={c[1]} b={c[n]} cen={CEN4} start={L(scene, 4, 0.05)} end={L(scene, 4, 0.5)} color="#f59f0a" w={6} />)}
    </>
  );
};

// ============================================================ sol1-square
export const Square: SceneComponent = ({ scene }) => {
  const x0 = 260, y0 = 200, S = 520, cell = S / 4;
  const f = useCurrentFrame();
  void f;
  const t1 = L(scene, 1, 0.45), t2 = L(scene, 2, 0.15);
  const t3 = L(scene, 3, 0.1);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <rect x={x0} y={y0} width={S} height={S} rx={14} fill="#fff" stroke="#c9cfdd" strokeWidth={5} />
        {range(3).map((i) => <line key={`h${i}`} x1={x0} x2={x0 + S} y1={y0 + cell * (i + 1)} y2={y0 + cell * (i + 1)} stroke="#c9cfdd" strokeWidth={5} />)}
        {range(3).map((i) => <line key={`v${i}`} x1={x0 + cell * (i + 1)} x2={x0 + cell * (i + 1)} y1={y0 + cell} y2={y0 + S} stroke="#e3e6ee" strokeWidth={3} />)}
      </svg>
      <GreenRow t={t1} x={x0} y={y0} w={S} h={cell} />
      {range(3).map((r) => range(4).map((k) => (
        <Cell key={`${r}${k}`} x={x0 + k * cell} y={y0 + cell * (r + 1)} s={cell} n={k + 1} start={t2 + r * 6 + k * 2} purple={k === 0} pt={t2 + 30 + r * 6} />
      )))}
      {range(4).map((r) => (
        <Fragment key={r}>
          <Lbl x={240} y={y0 + cell * r + 36} w={190} align="right" size={48} start={2 + r * 3}>1 → {r + 1}</Lbl>
          <Lbl x={x0 + S + 24} y={y0 + cell * r + 40} w={140} start={2 + r * 3} size={52} color={C.muted}>1/4</Lbl>
        </Fragment>
      ))}
      <Lbl x={1000} y={160} start={t3} size={52} w={800}>4 cells, then 3 more</Lbl>
      <TexRow x={1000} y={240} tex="4+3=7" start={L(scene, 3, 0.35)} size={64} />
      <TexRow x={1000} y={360} tex="\dfrac7{16}" start={L(scene, 3, 0.6)} size={56} color={GRN} glow={L(scene, 3, 0.6)} />
      <TexRow x={1000} y={590} tex="\dfrac14+\dfrac3{16}=\dfrac7{16}" start={L(scene, 3, 0.75)} size={52} />
    </>
  );
};
const GreenRow: React.FC<{ t: number; x: number; y: number; w: number; h: number }> = ({ t, x, y, w, h }) => {
  const f = useCurrentFrame();
  const p = Math.min(1, Math.max(0, (f - t) / 16));
  if (p <= 0) return null;
  return <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><rect x={x + 4} y={y + 4} width={(w - 8) * p} height={h - 8} rx={10} fill={GRN} opacity={0.55} /></svg>;
};
const Cell: React.FC<{ x: number; y: number; s: number; n: number; start: number; purple: boolean; pt: number }> = ({ x, y, s, n, start, purple, pt }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const pp = purple ? win(f, pt) : 0;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={o}>
      {pp > 0 && <rect x={x + 5} y={y + 5} width={s - 10} height={s - 10} rx={10} fill={VIO} opacity={0.35 * pp} />}
      <text x={x + s / 2} y={y + s / 2 + 18} textAnchor="middle" fontSize={56} fontWeight={900} fill={pp > 0 ? VIO : C.ink}>{n}</text>
    </svg>
  );
};

// ============================================================ sol1-sum
export const Sum: SceneComponent = ({ scene }) => {
  const tag: Record<number, [number, number]> = { 1: [70, 170], 2: [790, 170], 3: [790, 590], 4: [70, 590] };
  return (
    <>
      <Discs pos={POS4} />
      {[1, 2, 3, 4].map((n) => <TexRow key={n} x={tag[n][0]} y={tag[n][1]} tex="\dfrac7{16}" start={L(scene, 0, 0.3 + n * 0.1)} size={48} color={GRN} />)}
      <Lbl x={1000} y={130} start={L(scene, 1, 0.3)} size={52} w={880}>good = 1 point, not good = 0</Lbl>
      <TexRow x={1000} y={220} tex="4\times\dfrac7{16}=\dfrac{28}{16}" start={L(scene, 2, 0.1)} size={52} />
      <Lbl x={1000} y={375} start={L(scene, 2, 0.55)} size={52} color={VIO} w={400}>÷4, top and bottom</Lbl>
      <TexRow x={1000} y={450} tex="=\dfrac74" start={L(scene, 3, 0.1)} size={72} color={GRN} glow={L(scene, 3, 0.1)} />
      <Chip x={1000} y={700} start={L(scene, 3, 0.7)} color={C.green} solid size={56}>Choice D: 7/4</Chip>
      <Chime at={L(scene, 3, 0.86)} />
    </>
  );
};
void win; void ARROW;
