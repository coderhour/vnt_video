import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti, Mark } from '../../lib/ui';
import { Ex3Fig } from './figs';
import { F, rowToks } from './scenesA';
import { AMB, Chime, Chips, Eq, Mk, Say, Tag, TICK, TokRow, VIO, tA, tB, view, type ChipState, type Tok } from './parts';

const A = tA();
const B = tB();
const T = (s: string) => (
  <span style={{ whiteSpace: 'nowrap' }}>
    <Tex tex={s} size={54} />
  </span>
);

const QCard: React.FC<{ y?: number; children: React.ReactNode }> = ({ y = 190, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 160, top: y, width: 1600, background: C.card, borderRadius: 32, padding: '26px 44px', fontSize: 54, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};

/** Tag over a token: small coloured disc with a letter. */
const Disc: React.FC<{ x: number; y: number; color: string; txt: string; start: number }> = ({ x, y, color, txt, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 56, height: 56, borderRadius: 28, background: color, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start) }}>
      {txt}
    </div>
  );
};

// =====================================================================================
// Example 1: paired squares
// =====================================================================================
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => F(f, at(scene, l, t), 10);
  const toks: Tok[] = [
    { tex: '50^2', show: s(0, 0.1) },
    { tex: '-', show: s(0, 0.25) },
    { tex: '49^2', show: s(0, 0.3) },
    { tex: '+', show: s(0, 0.5) },
    { tex: '48^2', show: s(0, 0.55) },
    { tex: '-', show: s(0, 0.72) },
    { tex: '47^2', show: s(0, 0.77) },
    { tex: '+ \\cdots +', show: s(1, 0.08) },
    { tex: '22^2', show: s(1, 0.4) },
    { tex: '-', show: s(1, 0.55) },
    { tex: '21^2', show: s(1, 0.6) },
  ];
  return (
    <>
      <TokRow x={110} y={330} toks={toks} size={68} />
      <Eq x={110} y={480} start={at(scene, 1, 0.88)} tex="= \;?" size={96} />
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 1, 0.0);
  const l4 = at(scene, 3, 0.0);
  const l5 = at(scene, 4, 0.0);
  const l6 = at(scene, 5, 0.0);
  const pl = (a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
  const sg = pl(at(scene, 0, 0.45), at(scene, 0, 0.8));
  const A_ = 1 - F(f, l2, 10);
  const Bo = F(f, l2, 12) * (1 - F(f, l4, 10));
  const Do = F(f, l4, 12) * (1 - F(f, l5, 10));
  const Eo = F(f, l5, 12) * (1 - F(f, l6, 10));
  const Go = F(f, l6, 12);
  const firstPair = pl(at(scene, 1, 0.35), at(scene, 2, 0.5));
  const Y = 190;
  const cells = [50, 49, 48, '⋯', 23, 22, 21];
  const cx = (i: number) => 330 + i * 210;
  const arcs: [number, number, number][] = [[0, 6, 250], [1, 5, 175], [2, 4, 100]];
  const arcP = (k: number) => F(f, at(scene, 5, 0.08 + k * 0.1), 14);
  const rowY = 400;
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: Y, opacity: A_ }}>
        <Tex tex="50^2 - 49^2 + 48^2 - 47^2 + \cdots + 22^2 - 21^2" size={64} />
        {sg > 0 && <div style={{ position: 'absolute', left: -10, top: -10, width: 1130, height: 110, borderRadius: 24, border: `6px solid ${C.primary}`, opacity: sg * 0.7 }} />}
      </div>
      <Tag x={110} y={Y + 130} start={at(scene, 0, 0.5)} out={l2} color={VIO} size={46}>
        difference of squares
      </Tag>
      <div style={{ position: 'absolute', left: 110, top: Y, opacity: Bo }}>
        <Tex tex="(50^2 - 49^2) + (48^2 - 47^2) + \cdots + (22^2 - 21^2)" size={64} />
        {firstPair > 0 && <div style={{ position: 'absolute', left: -8, top: -6, width: 350, height: 100, borderRadius: 22, background: `rgba(12,194,129,${0.22 * firstPair})`, border: `5px solid rgba(12,194,129,${firstPair})` }} />}
      </div>
      <div style={{ opacity: Bo }}>
        <Disc x={150} y={Y - 62} color={VIO} txt="a" start={at(scene, 1, 0.45)} />
        <Disc x={270} y={Y - 62} color={AMB} txt="b" start={at(scene, 1, 0.6)} />
      </div>
      <div style={{ opacity: ease(f, l4, 10) < 0.5 ? 1 : 1 - ease(f, l4, 10) }}>
        <Eq x={110} y={Y + 210} start={at(scene, 2, 0.15)} tex="(50 - 49)(50 + 49) = 1 \times 99 = 99" size={64} />
      </div>
      <div style={{ position: 'absolute', left: 110, top: Y, opacity: Do }}>
        <Tex tex="(50 + 49) + (48 + 47) + \cdots + (22 + 21)" size={64} />
      </div>
      <Say x={110} y={Y + 150} start={at(scene, 3, 0.35)} out={l5} size={46} color={C.muted} w={1500}>
        in each pair the two numbers are one apart
      </Say>
      <div style={{ position: 'absolute', left: 110, top: Y, opacity: Eo }}>
        <Tex tex="50 + 49 + 48 + \cdots + 21" size={72} />
      </div>
      <Tag x={110} y={Y + 150} start={at(scene, 4, 0.6)} out={l6} color={C.primary} size={52}>
        30 numbers
      </Tag>
      {/* L6: pairs */}
      <div style={{ opacity: Go }}>
        {cells.map((c, i) => (
          <div key={i} style={{ position: 'absolute', left: cx(i) - 90, top: rowY, width: 180, textAlign: 'center', fontSize: 72, fontWeight: 900, color: c === '⋯' ? C.muted : C.ink }}>
            {c}
          </div>
        ))}
        {cells.slice(0, -1).map((_, i) => (
          <div key={i} style={{ position: 'absolute', left: cx(i) + 85, top: rowY + 6, width: 40, textAlign: 'center', fontSize: 56, fontWeight: 800, color: C.muted }}>
            +
          </div>
        ))}
        <Stage>
          {arcs.map(([i, j, h], k) => {
            const p = arcP(k);
            const x1 = cx(i);
            const x2 = cx(j);
            const y0 = rowY - 6;
            const col = [C.violet, C.blue, C.primary][k];
            return (
              <g key={k} opacity={p}>
                <path d={`M ${x1} ${y0} C ${x1} ${y0 - h * 1.35} ${x2} ${y0 - h * 1.35} ${x2} ${y0}`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" />
                <text x={(x1 + x2) / 2} y={y0 - h - 36} textAnchor="middle" fontSize={56} fontWeight={900} fill={col} fontFamily="Nunito, sans-serif" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
                  71
                </text>
              </g>
            );
          })}
        </Stage>
        <Tag x={1480} y={rowY + 130} start={at(scene, 5, 0.5)} color={C.primary} size={52}>
          15 pairs
        </Tag>
        <Eq x={560} y={rowY + 125} start={at(scene, 5, 0.62)} tex="15 \times 71 =" size={84} />
        <Eq x={1010} y={rowY + 120} start={at(scene, 5, 0.86)} tex="1065" size={104} color={C.green} />
      </div>
      <Chime at={at(scene, 5, 0.97)} />
      <Confetti x={1150} y={560} start={at(scene, 5, 0.88)} seed={4} />
    </>
  );
};

// =====================================================================================
// Example 2: which numbers?
// =====================================================================================
const CH2 = ['50', '99', '148', '149', '150'];
const chips2 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH2.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

export const Ex2: SceneComponent = ({ scene }) => (
  <>
    <QCard>
      How many <Mark on={at(scene, 0, 0.55)}>integers from {T('1')} to {T('200')}</Mark> can be written as <Mark on={at(scene, 0, 0.8)}>{T('a^2 - b^2')}</Mark>?
      <div style={{ marginTop: 6, opacity: ease(useCurrentFrame(), at(scene, 1, 0.2), 12) }}>
        <Mark on={at(scene, 1, 0.3)}>
          {T('a')}, {T('b')} positive integers, {T('a > b')}
        </Mark>
      </div>
    </QCard>
    <Chips x={300} y={620} items={chips2((i) => at(scene, 2, 0.35 + i * 0.1))} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Say x={160} y={140} start={0} size={56} weight={900} w={1600}>
      How many integers from 1 to 200 are <span style={{ whiteSpace: 'nowrap' }}>a² − b²?</span>
    </Say>
    <Chips x={300} y={290} items={chips2(() => 0)} />
    <Countdown scene={scene} seconds={5} x={960} y={780} tick={TICK} />
  </>
);

// ---------- the number grid ----------
type Kind = 'g' | 'r' | 'x';
const GX = 90;
const GY = 215;
const CW = 172;
const RH = 52;
const HEAD = ['1 more', '2 more', '3 more', 'multiple of 4'];
const NumGrid: React.FC<{ f: number; ev: { test: (n: number) => boolean; start: number; kind: Kind; stag?: number }[]; headStart?: number }> = ({ f, ev, headStart = 0 }) => {
  const cells = Array.from({ length: 40 }, (_, i) => i + 1);
  return (
    <>
      {HEAD.map((h, c) => (
        <div key={c} style={{ position: 'absolute', left: GX + c * CW, top: GY - 88, width: CW - 4, textAlign: 'center', fontSize: 36, fontWeight: 800, color: C.muted, lineHeight: 1.05, opacity: ease(f, headStart, 10) }}>
          {h}
        </div>
      ))}
      {cells.map((n) => {
        const c = (n - 1) % 4;
        const r = Math.floor((n - 1) / 4);
        let kind: Kind | null = null;
        let p = 0;
        for (const e of ev) {
          if (!e.test(n)) continue;
          const pp = ease(f, e.start + (e.stag ?? 0) * (n / 40), 8);
          if (pp > 0) {
            kind = e.kind;
            p = pp;
          }
        }
        const bg = kind === 'g' ? C.green : kind === 'r' ? C.red : kind === 'x' ? '#d9dce4' : C.card;
        const fg = kind === 'g' || kind === 'r' ? '#fff' : kind === 'x' ? C.muted : C.ink;
        return (
          <div key={n} style={{ position: 'absolute', left: GX + c * CW, top: GY + r * RH, width: CW - 14, height: RH - 8, borderRadius: 12, background: p > 0 ? bg : C.card, color: p > 0 ? fg : C.ink, fontSize: 36, fontWeight: 800, lineHeight: `${RH - 8}px`, textAlign: 'center', boxShadow: '0 2px 8px rgba(30,40,80,0.07)', opacity: ease(f, headStart + 2, 10) }}>
            {n}
            {kind === 'x' && p > 0 && <span style={{ position: 'absolute', right: 8, top: -4, color: C.red, fontSize: 34, fontWeight: 900 }}>✗</span>}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: GX, top: GY + 10 * RH + 2, width: 4 * CW - 14, textAlign: 'center', fontSize: 38, fontWeight: 800, color: C.muted, opacity: ease(f, headStart + 4, 10) }}>⋮ up to 200</div>
    </>
  );
};

export const Ex2Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 940;
  const red = at(scene, 3, 0.5);
  return (
    <>
      <NumGrid f={f} ev={[{ test: (n) => n % 4 === 2, start: red, kind: 'r', stag: 30 }]} />
      <TokRow x={X} y={150} toks={rowToks(3, [], [])} size={62} />
      <Eq x={X} y={270} start={at(scene, 1, 0.1)} tex={`\\underbrace{(${A}-${B})\\;\\;(${A}+${B})}_{\\text{differ by } 2${B}}`} size={58} />
      <Tag x={X} y={470} start={at(scene, 1, 0.55)} color={VIO} size={44}>
        same parity
      </Tag>
      <Tag x={X + 330} y={470} start={at(scene, 1, 0.7)} color={C.blue} size={44}>
        odd × odd
      </Tag>
      <Tag x={X + 620} y={470} start={at(scene, 1, 0.82)} color={C.blue} size={44}>
        even × even
      </Tag>
      <Eq x={X} y={565} start={at(scene, 2, 0.1)} tex="\text{odd} \times \text{odd} = \text{odd}" size={54} />
      <Eq x={X} y={645} start={at(scene, 2, 0.55)} tex="\text{even} \times \text{even} = 4 \times \cdots" size={54} />
      <Eq x={X} y={728} start={at(scene, 3, 0.25)} tex="2,\; 6,\; 10,\; \dots" size={64} color={C.red} />
      <Mk x={X + 455} y={744} ok={false} start={at(scene, 3, 0.7)} />
    </>
  );
};

export const Ex2Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 940;
  const l5 = at(scene, 4, 0.0);
  const pageA = 1 - F(f, l5 - 4, 10);
  const ev = [
    { test: (n: number) => n % 4 === 2, start: 0, kind: 'r' as Kind },
    { test: (n: number) => n === 5 || n === 7, start: at(scene, 0, 0.35), kind: 'g' as Kind },
    { test: (n: number) => n % 2 === 1 && (n >= 9 || n === 3), start: at(scene, 1, 0.45), kind: 'g' as Kind, stag: 36 },
    { test: (n: number) => n === 8 || n === 12, start: at(scene, 2, 0.35), kind: 'g' as Kind },
    { test: (n: number) => n % 4 === 0 && n >= 16, start: at(scene, 3, 0.45), kind: 'g' as Kind, stag: 36 },
    { test: (n: number) => n === 1 || n === 4, start: at(scene, 4, 0.2), kind: 'x' as Kind },
  ];
  const L7 = at(scene, 6, 0.0);
  const rev = at(scene, 6, 0.9);
  const ChipsRow = (
    <Chips
      x={X - 30}
      y={680}
      items={chips2(() => L7, [{ dim: at(scene, 7, 0.55) }, { dim: at(scene, 7, 0.1) }, { right: rev }, {}, {}])}
      tags={{
        0: { text: '4, 8, …', start: at(scene, 7, 0.6) },
        1: { text: 'odd only', start: at(scene, 7, 0.15) },
        3: { text: '+1 or +4', start: at(scene, 8, 0.45) },
        4: { text: '+1 and +4', start: at(scene, 8, 0.8) },
      }}
    />
  );
  const rp = pop(f, rev, 30);
  return (
    <>
      <NumGrid f={f} ev={ev} headStart={-30} />
      <div style={{ opacity: pageA }}>
        <Eq x={X} y={150} start={at(scene, 0, 0.3)} tex="5 = 3^2 - 2^2" size={52} color={C.green} />
        <Eq x={X + 400} y={150} start={at(scene, 0, 0.62)} tex="7 = 4^2 - 3^2" size={52} color={C.green} />
        <Eq x={X} y={250} start={at(scene, 1, 0.0)} tex="(k+1)^2 - k^2 = 2k + 1" size={56} />
        <Eq x={X} y={350} start={at(scene, 2, 0.3)} tex="8 = 3^2 - 1^2" size={52} color={C.green} />
        <Eq x={X + 400} y={350} start={at(scene, 2, 0.62)} tex="12 = 4^2 - 2^2" size={52} color={C.green} />
        <Eq x={X} y={450} start={at(scene, 3, 0.0)} tex="(k+1)^2 - (k-1)^2 = 4k" size={56} />
      </div>
      <Eq x={X} y={135} start={at(scene, 4, 0.25)} tex="1 = 1 \times 1" size={52} />
      <Eq x={X + 420} y={135} start={at(scene, 4, 0.5)} tex="4 = 2 \times 2" size={52} />
      <Say x={X} y={215} start={at(scene, 4, 0.7)} size={42} color={C.muted} w={900}>
        <div style={{ whiteSpace: 'nowrap' }}>1 × 4: odd × even ✗</div>
      </Say>
      <Eq x={X} y={275} start={at(scene, 4, 0.85)} tex="\to b = 0" size={52} color={C.red} />
      <Eq x={X} y={345} start={at(scene, 5, 0.38)} tex="3, 5, \dots, 199 \;\to\; 99" size={54} />
      <Eq x={X} y={420} start={at(scene, 5, 0.68)} tex="8, 12, \dots, 200 \;\to\; 49" size={54} />
      <Eq x={X} y={515} start={at(scene, 6, 0.1)} tex="99 + 49 =" size={84} />
      {rp > 0 && (
        <div style={{ position: 'absolute', left: X + 470, top: 508, width: 250, textAlign: 'center', transform: `scale(${0.5 + 0.5 * rp})`, opacity: Math.min(1, rp * 1.5), background: C.card, borderRadius: 30, padding: '10px 0', boxShadow: `0 0 0 8px ${C.primary}, 0 24px 80px rgba(12,194,129,0.35)` }}>
          <Tex tex="148" size={96} color={C.green} />
        </div>
      )}
      {f >= L7 && ChipsRow}
      <Chime at={at(scene, 6, 0.97)} />
      <Confetti x={X + 320} y={600} start={rev + 4} seed={9} />
    </>
  );
};

// =====================================================================================
// Example 3: a hidden square
// =====================================================================================
const CH3 = ['80', '576', '626', '656', '756'];
const chips3 = (start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => CH3.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

export const Ex3: SceneComponent = ({ scene }) => (
  <>
    <QCard>
      For which <Mark on={at(scene, 0, 0.5)}>positive integers {T('n')}</Mark> is <Mark on={at(scene, 0, 0.6)}>{T('n(n + 100)')}</Mark> a perfect square?
      <div style={{ marginTop: 6, opacity: ease(useCurrentFrame(), at(scene, 1, 0.0), 12) }}>
        <Mark on={at(scene, 1, 0.1)}>Find the sum of all such {T('n')}.</Mark>
      </div>
    </QCard>
    <Chips x={300} y={620} items={chips3((i) => at(scene, 1, 0.45 + i * 0.1))} />
  </>
);

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Say x={160} y={140} start={0} size={56} weight={900} w={1600}>
      <span style={{ whiteSpace: 'nowrap' }}>n(n + 100) is a perfect square. Sum of all n?</span>
    </Say>
    <Chips x={300} y={290} items={chips3(() => 0)} />
    <Countdown scene={scene} seconds={5} x={960} y={780} tick={TICK} />
  </>
);

export const Ex3Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = at(scene, 4, 0.0);
  const early = 1 - F(f, l5 - 4, 10);
  const m = view(1290, 600, 60);
  const ticks = F(f, at(scene, 1, 0.3));
  const fill = F(f, at(scene, 3, 0.1), 20);
  const X = 70;
  const sz = 54;
  return (
    <>
      <div style={{ opacity: early }}>
        <Eq x={X} y={150} start={at(scene, 0, 0.3)} tex="n(n + 100) = m^2" size={sz} />
        <Eq x={X} y={235} start={at(scene, 0, 0.75)} tex="n^2 + 100n = m^2" size={sz} />
        <Eq x={X} y={340} start={at(scene, 1, 0.35)} tex="100n = 2 \cdot {\color{#f59f0a}50} \cdot {\color{#7b61ff}n}" size={sz} />
        <Eq x={X} y={445} start={at(scene, 2, 0.45)} tex="(n+50)^2 = n^2 + 100n + 2500" size={sz} />
        <Eq x={X} y={550} start={at(scene, 3, 0.45)} tex="n^2 + 100n + 2500 = m^2 + 2500" size={sz} />
        <Eq x={X} y={635} start={at(scene, 3, 0.75)} tex="(n+50)^2 = m^2 + 2500" size={sz} />
      </div>
      <Eq x={X} y={150} start={l5 - 4} tex="(n+50)^2 = m^2 + 2500" size={sz} />
      <Eq x={X} y={260} start={at(scene, 4, 0.4)} tex="(n+50)^2 - m^2 = 2500" size={sz + 4} />
      <div style={{ position: 'absolute', left: X, top: 370, display: 'flex', gap: 14, alignItems: 'flex-start', whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 5, 0.4)) }}>
        <div style={{ textAlign: 'center' }}>
          <Tex tex="(n+50-m)" size={sz + 4} />
          <div style={{ fontSize: 38, fontWeight: 900, opacity: ease(f, at(scene, 5, 0.6), 10) }}>
            <span style={{ color: VIO }}>a</span> − <span style={{ color: AMB }}>b</span>
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <Tex tex="(n+50+m)" size={sz + 4} />
          <div style={{ fontSize: 38, fontWeight: 900, opacity: ease(f, at(scene, 5, 0.7), 10) }}>
            <span style={{ color: VIO }}>a</span> + <span style={{ color: AMB }}>b</span>
          </div>
        </div>
        <Tex tex="= 2500" size={sz + 4} />
      </div>
      <Stage>
        <Ex3Fig m={m} ticks={ticks * early} fill={fill} />
      </Stage>
      <div style={{ opacity: early }}>
        <Tag x={1250} y={735} start={at(scene, 1, 0.55)} color={VIO} size={40}>
          a = n
        </Tag>
        <Tag x={1470} y={735} start={at(scene, 1, 0.7)} color={AMB} size={40}>
          b = 50
        </Tag>
      </div>
    </>
  );
};

export const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = 90;
  const RX = 960;
  const grey = ease(f, at(scene, 2, 0.35), 10);
  const rev = at(scene, 6, 0.88);
  const L7 = at(scene, 6, 0.0);
  const rp = pop(f, rev, 30);
  const pairRow = (y: number, tex: string, start: number, g = 0) => (
    <Eq x={X} y={y} start={start} tex={tex} size={52} color={g > 0 ? C.muted : C.ink} />
  );
  return (
    <>
      <Eq x={X} y={115} start={at(scene, 0, 0.1)} tex={`\\underbrace{(n+50-m)\\;\\;(n+50+m)}_{\\text{differ by } 2m}`} size={52} />
      <Tag x={X} y={298} start={at(scene, 0, 0.35)} color={VIO} size={42}>
        same parity
      </Tag>
      <Tag x={X + 330} y={298} start={at(scene, 0, 0.65)} color={C.blue} size={42}>
        2500 is even → both even
      </Tag>
      <Eq x={X} y={372} start={at(scene, 1, 0.05)} tex="2500 = 2 \times 2 \times 625" size={48} />
      <Eq x={X} y={437} start={at(scene, 1, 0.2)} tex="625 = 1 \times 625 = 5 \times 125 = 25 \times 25" size={40} />
      {pairRow(535, '2 \\times 1250', at(scene, 1, 0.3))}
      {pairRow(612, '10 \\times 250', at(scene, 1, 0.55))}
      {pairRow(689, '50 \\times 50', at(scene, 1, 0.8), grey)}
      <Eq x={X + 320} y={693} start={at(scene, 2, 0.35)} tex="m = 0, \; n = 0" size={44} color={C.red} />
      <Mk x={X + 640} y={697} ok={false} start={at(scene, 2, 0.7)} />
      <Eq x={RX} y={150} start={at(scene, 3, 0.25)} tex="\dfrac{(n+50-m) + (n+50+m)}{2}" size={52} />
      <Eq x={RX + 220} y={290} start={at(scene, 3, 0.7)} tex="= n + 50" size={56} />
      <div style={{ position: 'absolute', left: 560, top: 490, width: 170, textAlign: 'center', fontSize: 38, fontWeight: 900, color: C.muted, opacity: ease(f, at(scene, 4, 0.0), 10) }}>n + 50</div>
      <div style={{ position: 'absolute', left: 740, top: 490, width: 100, textAlign: 'center', fontSize: 38, fontWeight: 900, color: C.muted, opacity: ease(f, at(scene, 4, 0.0), 10) }}>n</div>
      <Eq x={560} y={535} start={at(scene, 4, 0.1)} tex="626" size={52} />
      <Eq x={730} y={535} start={at(scene, 4, 0.8)} tex="576" size={52} color={VIO} />
      <Eq x={560} y={612} start={at(scene, 5, 0.1)} tex="130" size={52} />
      <Eq x={730} y={612} start={at(scene, 5, 0.8)} tex="80" size={52} color={VIO} />
      {rp > 0 && (
        <div style={{ position: 'absolute', left: RX, top: 410, width: 760, textAlign: 'center', transform: `scale(${0.5 + 0.5 * rp})`, opacity: Math.min(1, rp * 1.5), background: C.card, borderRadius: 30, padding: '14px 0', boxShadow: `0 0 0 8px ${C.primary}, 0 24px 80px rgba(12,194,129,0.35)` }}>
          <Tex tex="576 + 80 = 656" size={88} />
        </div>
      )}
      {f >= L7 && (
        <Chips
          x={RX - 40}
          y={635}
          items={chips3(() => L7, [{ dim: at(scene, 7, 0.45) }, { dim: at(scene, 7, 0.2) }, {}, { right: rev }, {}])}
          tags={{
            0: { text: 'only one', start: at(scene, 7, 0.5) },
            1: { text: 'only one', start: at(scene, 7, 0.25) },
            2: { text: 'n + 50', start: at(scene, 8, 0.25) },
            4: { text: '626 + 130', start: at(scene, 8, 0.65) },
          }}
        />
      )}
      <Chime at={at(scene, 6, 0.97)} />
      <Confetti x={RX + 380} y={500} start={rev + 4} seed={13} />
    </>
  );
};

void [AMB];
export type { Scene };
