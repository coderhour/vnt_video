import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { A, B, Card, CHIME, Chip, Lbl, Mk, PC, Pill, QCard, Slot, SwapArrow, TexAt, Tile, TICK, ta, tb, tc, tp, win } from './parts';
import { Boxes, TILE_X } from './scenes1';

const L = at;
const P5 = '#0891b2', P8 = '#a855f7', P9 = C.green;
const PCOL: Record<number, string> = { 5: P5, 8: P8, 9: P9 };

// ============================================================ sol1-count
export const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l1, l2, l3, l4] = [L(scene, 1, 0), L(scene, 2, 0), L(scene, 3, 0), L(scene, 4, 0)];
  const cx = [560, 960, 1360];
  const hop = f < L(scene, 1, 0.45) ? 0 : f < L(scene, 1, 0.7) ? 1 : 2;
  const cyc = Math.min(3, Math.floor(Math.max(0, (f - L(scene, 2, 0.05)) / (0.14 * scene.lines[2].frames))));
  const s0 = ['5', '2', '1/2', '1/5'][cyc];
  const s2 = ['1/5', '1/2', '2', '5'][cyc];
  const content = (i: number): string | undefined => {
    if (f < l1) return '1';
    if (f < l2) return i === hop ? '1' : undefined;
    return i === 1 ? '1' : i === 0 ? s0 : s2;
  };
  const prime = [2, 3, 5];
  return (
    <>
      {cx.map((x, i) => (
        <div key={i}>
          <Slot cx={x} y={210} start={0} tex={content(i)} size={content(i)?.includes('/') ? 52 : 64} border={f >= l1 ? PC[prime[i]] : C.line} />
          <TexAt x={x} y={125} w={200} size={64} start={l1} tex={tp(prime[i])} />
        </div>
      ))}
      <TexAt x={960} y={390} w={1400} size={64} start={L(scene, 0, 0.3)} end={l1} tex={`${ta('a')} = ${tb('b')} = ${tp(2, '2^2')} \\cdot ${tp(3, '3^2')} \\cdot ${tp(5, '5^2')} = 900`} />
      <Chip x={1450} y={470} color={C.violet} solid size={46} start={L(scene, 0, 0.75)} end={l1}>1 pair</Chip>
      <Chip x={1100} y={345} color={C.violet} solid size={46} start={L(scene, 1, 0.78)} end={l2}>3 ways</Chip>
      <Chip x={410} y={345} color={C.violet} solid size={46} start={L(scene, 2, 0.2)} w={300}>4 ways</Chip>
      <Chip x={1210} y={345} color={C.muted} solid size={46} start={L(scene, 2, 0.6)} w={300}>forced</Chip>
      <TexAt x={960} y={450} size={80} start={L(scene, 3, 0.1)} tex="3 \times 4 = 12" />
      <TexAt x={960} y={580} size={90} start={L(scene, 3, 0.6)} end={l4} tex="12 + 1 = ?" />
      <TexAt x={960} y={580} size={96} color={C.green} start={l4 + 4} tex="12 + 1 = 13" />
      <Chip x={1380} y={720} color={C.green} solid size={56} start={L(scene, 4, 0.8)}>choice E</Chip>
      <Answer x={1580} y={570} value="13" start={L(scene, 4, 0.8)} chime={CHIME} />
      <Confetti x={1580} y={570} start={L(scene, 4, 0.8)} seed={13} />
    </>
  );
};

// ============================================================ sol2-idea
const ROWS2 = [[1, 5], [2, 4], [3, 3], [4, 2], [5, 1]];
export const Sol2Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const prodAt = [L(scene, 2, 0.05), L(scene, 2, 0.4), L(scene, 2, 0.72), L(scene, 2, 0.86), L(scene, 2, 0.95)];
  const x0 = 1260;
  return (
    <>
      <Pill x={500} y={125} start={L(scene, 0, 0.1)} size={44}>equal counts → product is a square</Pill>
      <TexAt x={960} y={205} size={84} start={L(scene, 0, 0.55)} tex={`n \\times n`} />
      {['a’s factor', 'b’s factor', 'product'].map((h, i) => <Lbl key={i} x={[230, 450, 700][i]} y={300} w={220} align="center" size={36} color={[A, B, C.ink][i]} start={l1}>{h}</Lbl>)}
      {ROWS2.map(([a, b], r) => {
        const st = l1 + 6 * r;
        const o = win(f, st);
        const prod = a * b;
        const mirror = r > 2;
        return (
          <div key={r}>
            {o > 0 && <div style={{ position: 'absolute', left: 100, top: 345 + 88 * r, width: 700, height: 80, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `4px solid ${C.line}`, opacity: o }} />}
            <Lbl x={230} y={352 + 88 * r} w={200} align="center" size={56} weight={900} color={A} start={st}>{a}</Lbl>
            <Lbl x={450} y={352 + 88 * r} w={200} align="center" size={56} weight={900} color={B} start={st}>{b}</Lbl>
            <TexAt x={700} y={350 + 88 * r} w={200} size={56} color={PCOL[prod === 5 ? 5 : prod === 8 ? 8 : 9]} start={prodAt[r]} o={mirror ? 0.45 : 1} tex={`\\textbf{${prod}}`} />
          </div>
        );
      })}
      {[2, 3, 5].map((p, i) => (
        <div key={p}>
          <TexAt x={x0 + 85 + 220 * i} y={345} w={200} size={64} start={L(scene, 3, 0.05)} tex={tp(p)} />
          <Slot cx={x0 + 85 + 220 * i} y={430} w={180} start={L(scene, 3, 0.1 + 0.05 * i)} tex="?" size={64} border={PC[p]} />
        </div>
      ))}
      <Lbl x={1565} y={570} w={620} align="center" size={56} start={L(scene, 3, 0.35)}>5, 8 or 9</Lbl>
      <Pill x={1260} y={670} start={L(scene, 3, 0.65)} size={40}>product = a square</Pill>
    </>
  );
};

// ============================================================ sol2-squares
const LinkPair: React.FC<{ cx: number; y: number; n: number; start: number; end?: number }> = ({ cx, y, n, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const box = (x: number) => <div style={{ position: 'absolute', left: x, top: 0, width: 90, height: 90, borderRadius: 20, background: PCOL[n], color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>;
  return <div style={{ position: 'absolute', left: cx - 130, top: y, width: 260, height: 90, opacity: o }}>{box(0)}{box(170)}<div style={{ position: 'absolute', left: 90, top: 41, width: 80, height: 8, background: PCOL[n], borderRadius: 4 }} />{/* link */}</div>;
};
export const Sol2Squares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l1, l2, l3, l4, l5, l6, l7] = [1, 2, 3, 4, 5, 6, 7].map((i) => L(scene, i, 0));
  const cards = [{ cx: 340, t: [9, 9, 9], st: L(scene, 1, 0.22) }, { cx: 960, t: [9, 5, 5], st: L(scene, 1, 0.5) }, { cx: 1580, t: [9, 8, 8], st: L(scene, 1, 0.76) }];
  const col = (n: number) => tc(PCOL[n], String(n));
  return (
    <>
      <TexAt x={380} y={150} w={400} size={76} start={L(scene, 0, 0.05)} end={l1} tex={`${col(9)} = 3^2`} />
      {f < l1 && <Mk x={560} y={165} ok start={L(scene, 0, 0.3)} size={56} />}
      <LinkPair cx={960} y={145} n={5} start={L(scene, 0, 0.5)} end={l1} />
      <LinkPair cx={1500} y={145} n={8} start={L(scene, 0, 0.78)} end={l1} />
      {cards.map((c, i) => (
        <Card key={i} x={c.cx - 260} y={300} w={520} h={110} start={c.st} border={i === 0 ? C.line : C.line}>
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={c.t.map(col).join(' \\cdot ')} size={64} /></div>
        </Card>
      ))}
      <Chip x={190} y={640} w={300} color={C.green} solid size={46} start={L(scene, 2, 0.7)}>1 pair</Chip>
      <Chip x={810} y={640} w={300} color={C.green} solid size={46} start={L(scene, 4, 0.8)}>6 pairs</Chip>
      <Chip x={1430} y={640} w={300} color={C.green} solid size={46} start={L(scene, 5, 0.85)}>6 pairs</Chip>
      {/* card 2: the two 5s go opposite ways */}
      <TexAt x={960} y={430} w={700} size={56} start={L(scene, 3, 0.3)} end={l4} tex={`${ta('a')}\\!:\\ 4\\ \\text{and}\\ 0`} />
      <Chip x={780} y={515} w={360} color={C.green} size={44} start={L(scene, 3, 0.45)} end={l4}>opposite ways</Chip>
      <TexAt x={960} y={590} w={700} size={56} color={C.muted} start={L(scene, 3, 0.62)} end={l4} tex={`${ta('a')}\\!:\\ 4\\ \\text{and}\\ 4`} />
      <div style={{ position: 'absolute', left: 740, top: 624, width: 440 * ease(f, L(scene, 3, 0.7), 10), height: 7, background: C.red, borderRadius: 4, opacity: win(f, L(scene, 3, 0.7), l4) }} />
      <Lbl x={960} y={665} w={700} align="center" size={42} color={C.red} start={L(scene, 3, 0.78)} end={l4}>{'a’s count is bigger'}</Lbl>
      <TexAt x={960} y={450} w={600} size={72} start={L(scene, 4, 0.4)} tex="3 \times 2 = 6" />
      <TexAt x={1580} y={445} w={520} size={56} start={L(scene, 5, 0.3)} tex={`${ta('a')}\\!:\\ 3\\ \\text{and}\\ 1`} />
      <TexAt x={960} y={730} w={900} size={84} start={l6 + 6} end={l7} tex="1 + 6 + 6 = 13" />
      <Mk x={1330} y={750} ok start={l6 + 20} size={64} />
      <Pill x={130} y={740} start={l7 + 6} size={46}>Scores: faster to count</Pill>
      <Pill x={1010} y={740} start={l7 + 22} color={C.primary} size={46}>Squares: a good check</Pill>
    </>
  );
};

// ============================================================ traps
const TCard: React.FC<{ x: number; y: number; start: number; off: number; title: string; children: React.ReactNode }> = ({ x, y, start, off, title, children }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.55 * ease(f, off, 10);
  return (
    <>
      <Card x={x} y={y} w={860} h={320} start={start} border={C.red} o={dim} />
      <div style={{ opacity: dim * win(f, start) }}>
        <div style={{ position: 'absolute', left: x + 30, top: y + 12, fontSize: 54, fontWeight: 900, color: C.red }}>{title}</div>
        {children}
      </div>
    </>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const [l1, l2, l3, l4] = [1, 2, 3, 4].map((i) => L(scene, i, 0));
  const XL = 50, XR = 1010, YT = 120, YB = 465;
  return (
    <>
      <TCard x={XL} y={YT} start={0} off={l2} title="A: 1">
        <TexAt x={XL + 40} y={YT + 90} w={800} align="left" size={52} start={L(scene, 0, 0.4)} tex={`\\text{only }${ta('a')} = ${tb('b')}\\ \\to\\ (900,\\ 900)`} />
        <TexAt x={XL + 40} y={YT + 160} w={800} align="left" size={50} start={l1 + 20} tex={`144:\\ 5 \\times 3 = 15`} />
        <TexAt x={XL + 40} y={YT + 225} w={800} align="left" size={50} start={L(scene, 1, 0.4)} tex={`5{,}625 = ${tp(3, '3^2')} \\times ${tp(5, '5^4')}:\\ 3 \\times 5 = 15`} />
        <Chip x={XL + 640} y={YT + 12} color={C.green} solid size={44} start={L(scene, 1, 0.75)}>tie ✓</Chip>
      </TCard>
      <TCard x={XR} y={YT} start={l2} off={NEVERF} title="C: 7">
        <Chip x={XR + 25} y={YT + 95} color={C.ink} size={44} start={l2 + 20}>(144, 5,625)</Chip>
        <SwapArrow cx={XR + 430} y={YT + 128} start={l2 + 30} w={110} />
        <Chip x={XR + 500} y={YT + 95} color={C.ink} size={44} start={l2 + 40}>(5,625, 144)</Chip>
        <Lbl x={XR + 40} y={YT + 175} w={800} size={46} color={C.violet} start={L(scene, 2, 0.45)}>2 ordered pairs</Lbl>
        <TexAt x={XR + 40} y={YT + 235} w={800} align="left" size={54} start={L(scene, 2, 0.7)} tex="6 + 1 = 7" />
      </TCard>
      <TCard x={XL} y={YB} start={l3} off={NEVERF} title="B: 6">
        <TexAt x={XL + 40} y={YB + 90} w={800} align="left" size={56} start={L(scene, 3, 0.3)} tex="12 \div 2 = 6" />
        <Chip x={XL + 40} y={YB + 190} color={C.red} size={44} start={L(scene, 3, 0.55)}>no order</Chip>
        <Chip x={XL + 310} y={YB + 190} color={C.red} size={44} start={L(scene, 3, 0.75)}>no (900, 900)</Chip>
      </TCard>
      <TCard x={XR} y={YB} start={l4} off={NEVERF} title="D: 12">
        <TexAt x={XR + 40} y={YB + 90} w={800} align="left" size={56} start={L(scene, 4, 0.2)} tex="3 \times 4 = 12" />
        <Chip x={XR + 40} y={YB + 175} color={C.red} dashed size={44} start={L(scene, 4, 0.5)}>(900, 900)</Chip>
        <TexAt x={XR + 400} y={YB + 172} w={300} align="left" size={56} start={L(scene, 4, 0.75)} tex="+\ 1" />
      </TCard>
    </>
  );
};
const NEVERF = 1e9;

// ============================================================ variant + try2
const VCard: React.FC = () => (
  <Card x={160} y={140} w={1600} start={0}>
    <div style={{ padding: '18px 40px', fontSize: 54, fontWeight: 600, lineHeight: 1.5 }}>
      <Tex tex={`${ta('a')}${tb('b')} = 210^2`} size={58} />, same number of divisors. How many ordered pairs <Tex tex={`(${ta('a')}, ${tb('b')})`} size={58} />?
    </div>
  </Card>
);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <TexAt x={960} y={400} w={1600} size={88} start={L(scene, 1, 0.55)} tex={`210 = ${tp(2)} \\times ${tp(3)} \\times ${tp(5)} \\times ${tp(7)}`} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const takes = [{ t: '0', s: '1/3' }, { t: '1', s: '2/2 = 1' }, { t: '2', s: '3/1 = 3' }];
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l1, l2, l3, l4] = [1, 2, 3, 4].map((i) => L(scene, i, 0));
  const cx = [1060, 1290, 1520, 1750];
  const prm = [2, 3, 5, 7];
  const vals = (f < l2 ? ['1', '1', '1', '1'] : f < l3 ? ['3', '1/3', '1', '1'] : ['3', '3', '1/3', '1/3']);
  const pairs = ['2, 3', '2, 5', '2, 7', '3, 5', '3, 7', '5, 7'];
  return (
    <>
      <TexAt x={960} y={125} w={1700} size={64} start={L(scene, 0, 0.05)} end={l4} tex={`210^2 = ${tp(2, '2^2')} \\times ${tp(3, '3^2')} \\times ${tp(5, '5^2')} \\times ${tp(7, '7^2')}`} />
      <Lbl x={160} y={235} w={300} size={36} color={A} start={L(scene, 0, 0.3)} end={l4}>a takes</Lbl>
      <Lbl x={440} y={235} w={300} size={36} start={L(scene, 0, 0.3)} end={l4}>score</Lbl>
      {takes.map((r, i) => (
        <div key={i}>
          <Card x={140} y={285 + 120 * i} w={760} h={108} start={L(scene, 0, 0.5 + 0.15 * i)} end={l4} border={C.line} />
          <Lbl x={230} y={304 + 120 * i} w={200} size={58} weight={900} color={A} align="center" start={L(scene, 0, 0.5 + 0.15 * i)} end={l4}>{r.t}</Lbl>
          <TexAt x={540} y={300 + 120 * i} w={440} size={48} start={L(scene, 0, 0.5 + 0.15 * i)} end={l4} tex={r.s} />
        </div>
      ))}
      {prm.map((p, i) => (
        <div key={p}>
          <TexAt x={cx[i]} y={225} w={160} size={60} start={l1} end={l4} tex={tp(p)} />
          <Slot cx={cx[i]} y={300} w={200} h={110} start={l1} end={l4} tex={vals[i]} border={PC[p]} size={vals[i].includes('/') ? 52 : 60} />
        </div>
      ))}
      <Chip x={1330} y={430} color={C.violet} solid size={44} start={L(scene, 1, 0.45)} end={l2}>1 pair</Chip>
      <TexAt x={1400} y={440} w={700} size={60} start={L(scene, 2, 0.6)} end={l3} tex="4 \times 3 = 12" />
      {pairs.map((p, i) => (
        <TexAt key={p} x={1130 + 230 * (i % 3)} y={455 + 80 * Math.floor(i / 3)} w={220} size={52} start={L(scene, 3, 0.3 + 0.08 * i)} end={l4} tex={`\\{${p}\\}`} />
      ))}
      <Chip x={1330} y={650} color={C.violet} solid size={44} start={L(scene, 3, 0.8)} end={l4}>6 pairs</Chip>
      <TexAt x={760} y={370} w={1400} size={104} color={C.green} start={l4 + 4} tex="1 + 12 + 6 = 19" />
      <Answer x={1600} y={560} value="19" start={L(scene, 4, 0.8)} chime={CHIME} />
      <Confetti x={1600} y={560} start={L(scene, 4, 0.8)} seed={19} />
    </>
  );
};

// ============================================================ recap
const SPLIT: [number, number, number][] = [[2, 0, 4], [3, 2, 2], [5, 4, 0]]; // prime, tiles to a, tiles to b
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l1, l2] = [L(scene, 1, 0), L(scene, 2, 0)];
  const tiles: { p: number; k: number; to: 'a' | 'b'; j: number }[] = [];
  const cnt = { a: 0, b: 0 };
  for (const [p, na, nb] of [[2, 4, 0], [3, 2, 2], [5, 0, 4]]) for (let k = 0; k < 4; k++) { const to = k < na ? 'a' : 'b'; tiles.push({ p, k, to, j: cnt[to]++ }); }
  void SPLIT;
  const p = ease(f, L(scene, 0, 0.45), 30);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, l1, 10) }}>
        <TexAt x={960} y={130} w={1400} size={64} start={0} tex={`30^4 = ${tp(2, '2^4')} \\times ${tp(3, '3^4')} \\times ${tp(5, '5^4')}`} />
        <Boxes start={L(scene, 0, 0.2)} y={330} />
        {tiles.map((t, i) => {
          const row = [2, 3, 5].indexOf(t.p);
          const sx = TILE_X(t.k), sy = 280 + 0; void sy;
          const x0 = 700 + 90 * t.k + 0, y0 = 480 + 0 * row;
          void x0; void y0;
          const fromX = 780 + 100 * t.k, fromY = 330 + 120 * row + 160;
          const toX = t.to === 'a' ? 200 + 85 * (t.j % 3) + 40 : 1480 + 85 * (t.j % 3) + 40;
          const toY = 412 + 85 * Math.floor(t.j / 3);
          void sx;
          return <Tile key={i} x={fromX + (toX - fromX) * p} y={fromY + (toY - fromY) * p} p={t.p} s={76} o={win(f, L(scene, 0, 0.05) + 2 * i)} />;
        })}
      </div>
      <TexAt x={960} y={250} w={1700} size={72} start={l1 + 8} end={l2} tex={`(\\text{score})(\\text{score})(\\text{score}) = 1`} />
      <TexAt x={960} y={380} w={300} size={96} start={l1 + 26} end={l2} tex="\Updownarrow" />
      <Pill x={560} y={540} start={l1 + 44} size={54} color={C.primary}>equal divisor counts</Pill>
      <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
